import argparse
import json
import math
import re
import subprocess
import wave
from dataclasses import dataclass
from difflib import SequenceMatcher
from pathlib import Path


TOKEN_RE = re.compile(r"[a-z0-9]+")
NORMALIZE_TABLE = str.maketrans(
    {
        "’": "'",
        "‘": "'",
        "“": '"',
        "”": '"',
        "…": "...",
    }
)


@dataclass
class WordToken:
    token: str
    start: float
    end: float


def normalize_text(text: str) -> str:
    return text.translate(NORMALIZE_TABLE).lower().strip()


def tokenize(text: str) -> list[str]:
    normalized = normalize_text(text).replace("'", "")
    return TOKEN_RE.findall(normalized)


def parse_lyrics(lyrics_path: Path) -> list[dict]:
    raw_lines = lyrics_path.read_text(encoding="utf-8").splitlines()
    parsed = []
    group = 0

    for raw in raw_lines:
        line = raw.strip()
        if not line:
            group += 1
            continue

        parsed.append(
            {
                "text": line,
                "group": group,
                "tokens": tokenize(line),
            }
        )

    return parsed


def get_duration_seconds(audio_path: Path) -> float:
    if audio_path.suffix.lower() == ".wav":
        with wave.open(str(audio_path), "rb") as wav_file:
            return wav_file.getnframes() / float(wav_file.getframerate())

    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(result.stdout.strip())


def make_initial_prompt(lines: list[dict]) -> str:
    return "\n".join(line["text"] for line in lines[:18])


def transcribe_audio(audio_path: Path, lines: list[dict]) -> dict:
    import whisper

    model_name = "small.en"
    model = whisper.load_model(model_name)

    print(f"Using Whisper model: {model_name}")
    result = model.transcribe(
        str(audio_path),
        language="en",
        word_timestamps=True,
        verbose=False,
        temperature=0,
        condition_on_previous_text=False,
        initial_prompt=make_initial_prompt(lines) if lines else None,
        compression_ratio_threshold=2.8,
        no_speech_threshold=0.45,
    )
    return result


def flatten_transcript_words(result: dict) -> list[WordToken]:
    flattened = []

    for segment in result.get("segments", []):
        for word in segment.get("words", []):
            raw_word = word.get("word", "").strip()
            tokens = tokenize(raw_word)
            if not tokens:
                continue

            start = float(word["start"])
            end = float(word["end"])
            duration = max(end - start, 0.01)

            for index, token in enumerate(tokens):
                token_start = start + (duration * index / len(tokens))
                token_end = start + (duration * (index + 1) / len(tokens))
                flattened.append(
                    WordToken(token=token, start=token_start, end=token_end)
                )

    return flattened


def build_lyric_tokens(lines: list[dict]) -> list[dict]:
    tokens = []

    for line_index, line in enumerate(lines):
        for token_index, token in enumerate(line["tokens"]):
            tokens.append(
                {
                    "token": token,
                    "line_index": line_index,
                    "token_index": token_index,
                }
            )

    return tokens


def build_line_word_timings(lines, lyric_tokens, transcript_tokens, mapping, fps):
    line_word_timings = []
    line_token_indices = {index: [] for index in range(len(lines))}

    for lyric_index, token in enumerate(lyric_tokens):
        line_token_indices[token["line_index"]].append(lyric_index)

    for line_index, line in enumerate(lines):
        raw_words = line["text"].split()
        token_indices = line_token_indices[line_index]
        mapped_tokens = []

        for token_index in token_indices:
            transcript_index = mapping.get(token_index)
            mapped_tokens.append(
                transcript_tokens[transcript_index]
                if transcript_index is not None
                else None
            )

        pointer = 0
        visible_words = []
        for raw_word in raw_words:
            word_tokens = tokenize(raw_word)
            word_span = mapped_tokens[pointer : pointer + len(word_tokens)]
            pointer += len(word_tokens)

            matched = [token for token in word_span if token is not None]
            word_start = matched[0].start if matched else None
            word_end = matched[-1].end if matched else None

            visible_words.append(
                {
                    "text": raw_word,
                    "tokenCount": len(word_tokens),
                    "matchedTokenCount": len(matched),
                    "start": word_start,
                    "end": word_end,
                }
            )

        line_word_timings.append(visible_words)

    for line_words in line_word_timings:
        if not line_words:
            continue

        for word_index, word in enumerate(line_words):
            if word["start"] is not None and word["end"] is not None:
                continue

            previous_end = None
            next_start = None
            for candidate_index in range(word_index - 1, -1, -1):
                candidate_end = line_words[candidate_index]["end"]
                if candidate_end is not None:
                    previous_end = candidate_end
                    break

            for candidate_index in range(word_index + 1, len(line_words)):
                candidate_start = line_words[candidate_index]["start"]
                if candidate_start is not None:
                    next_start = candidate_start
                    break

            estimated_duration = max(0.12, 0.08 * max(len(word["text"]), 1))
            if (
                previous_end is not None
                and next_start is not None
                and next_start > previous_end
            ):
                gap = next_start - previous_end
                word["start"] = previous_end
                word["end"] = min(
                    next_start, previous_end + min(estimated_duration, gap)
                )
            elif previous_end is not None:
                word["start"] = previous_end
                word["end"] = previous_end + estimated_duration
            elif next_start is not None:
                word["end"] = next_start
                word["start"] = max(0.0, next_start - estimated_duration)

        cursor = None
        for word in line_words:
            if word["start"] is None or word["end"] is None:
                continue

            if cursor is not None and word["start"] < cursor:
                word["start"] = cursor
            word["end"] = max(word["end"], word["start"] + 0.05)
            cursor = word["end"]

        for word in line_words:
            if word["start"] is None or word["end"] is None:
                continue

            word["start"] = round(word["start"], 3)
            word["end"] = round(word["end"], 3)
            word["startFrame"] = max(0, int(round(word["start"] * fps)))
            word["endFrame"] = max(
                word["startFrame"] + 1, int(round(word["end"] * fps))
            )
            del word["tokenCount"]
            del word["matchedTokenCount"]

    return line_word_timings


def initial_alignment(lyric_tokens, transcript_tokens):
    matcher = SequenceMatcher(
        None,
        [token["token"] for token in lyric_tokens],
        [token.token for token in transcript_tokens],
        autojunk=False,
    )

    mapping = {}
    for lyric_start, transcript_start, size in matcher.get_matching_blocks():
        for offset in range(size):
            mapping[lyric_start + offset] = transcript_start + offset

    return mapping


def fuzzy_score(left: str, right: str) -> float:
    if left == right:
        return 1.0
    if left in right or right in left:
        return 0.88
    return SequenceMatcher(None, left, right).ratio()


def refine_alignment(lyric_tokens, transcript_tokens, mapping):
    used_transcript_indices = set(mapping.values())

    for lyric_index, lyric_token in enumerate(lyric_tokens):
        if lyric_index in mapping:
            continue

        left_candidates = [mapping[index] for index in mapping if index < lyric_index]
        right_candidates = [mapping[index] for index in mapping if index > lyric_index]
        search_start = (max(left_candidates) + 1) if left_candidates else 0
        search_end = (
            min(right_candidates) if right_candidates else len(transcript_tokens)
        )

        best_index = None
        best_score = 0.0

        for transcript_index in range(search_start, search_end):
            if transcript_index in used_transcript_indices:
                continue

            score = fuzzy_score(
                lyric_token["token"], transcript_tokens[transcript_index].token
            )
            if score > best_score:
                best_score = score
                best_index = transcript_index

        if best_index is not None and best_score >= 0.78:
            mapping[lyric_index] = best_index
            used_transcript_indices.add(best_index)

    return mapping


def build_line_timings(
    lines,
    lyric_tokens,
    transcript_tokens,
    mapping,
    line_word_timings,
    duration_seconds,
    fps,
):
    line_to_matches = {index: [] for index in range(len(lines))}

    for lyric_index, transcript_index in mapping.items():
        line_to_matches[lyric_tokens[lyric_index]["line_index"]].append(
            transcript_index
        )

    line_timings = []
    for line_index, line in enumerate(lines):
        matches = sorted(line_to_matches[line_index])
        token_count = len(line["tokens"])
        start = None
        end = None

        if matches:
            start = transcript_tokens[matches[0]].start
            end = transcript_tokens[matches[-1]].end

        confidence = (len(matches) / token_count) if token_count else 0.0
        line_timings.append(
            {
                "text": line["text"],
                "group": line["group"],
                "tokenCount": token_count,
                "matchCount": len(matches),
                "confidence": round(confidence, 3),
                "start": start,
                "end": end,
                "words": line_word_timings[line_index],
            }
        )

    for index, line in enumerate(line_timings):
        estimated_duration = max(1.05, 0.28 * max(line["tokenCount"], 1) + 0.22)

        previous_end = None
        next_start = None

        for candidate_index in range(index - 1, -1, -1):
            candidate_end = line_timings[candidate_index]["end"]
            if candidate_end is not None:
                previous_end = candidate_end
                break

        for candidate_index in range(index + 1, len(line_timings)):
            candidate_start = line_timings[candidate_index]["start"]
            if candidate_start is not None:
                next_start = candidate_start
                break

        if line["start"] is None and line["end"] is None:
            if previous_end is not None and next_start is not None:
                gap = max(next_start - previous_end, 0.3)
                line["start"] = previous_end + min(0.18, gap * 0.22)
                line["end"] = min(
                    next_start - 0.06,
                    line["start"] + min(estimated_duration, gap * 0.72),
                )
            elif previous_end is not None:
                line["start"] = previous_end + 0.08
                line["end"] = min(duration_seconds, line["start"] + estimated_duration)
            elif next_start is not None:
                line["end"] = max(0.6, next_start - 0.06)
                line["start"] = max(0.0, line["end"] - estimated_duration)
            else:
                line["start"] = 0.0
                line["end"] = min(duration_seconds, estimated_duration)
        elif line["start"] is None:
            line["start"] = max(0.0, line["end"] - estimated_duration)
        elif line["end"] is None:
            candidate_end = min(duration_seconds, line["start"] + estimated_duration)
            if next_start is not None:
                candidate_end = min(candidate_end, next_start - 0.05)
            line["end"] = max(line["start"] + 0.5, candidate_end)

    previous_start = 0.0
    for index, line in enumerate(line_timings):
        line["start"] = max(line["start"], 0.0)
        line["end"] = min(duration_seconds, max(line["end"], line["start"] + 0.45))
        line["start"] = max(
            line["start"], previous_start if index == 0 else previous_start + 0.08
        )

        if index < len(line_timings) - 1:
            next_line = line_timings[index + 1]
            if next_line["start"] is not None:
                line["end"] = min(
                    line["end"], max(line["start"] + 0.45, next_line["start"] - 0.04)
                )

        previous_start = line["start"]

    for line in line_timings:
        line["start"] = round(line["start"], 3)
        line["end"] = round(line["end"], 3)
        line["startFrame"] = max(0, int(round(line["start"] * fps)))
        line["endFrame"] = max(line["startFrame"] + 1, int(round(line["end"] * fps)))
        if line["words"]:
            first_word = next(
                (word for word in line["words"] if word.get("start") is not None), None
            )
            last_word = next(
                (
                    word
                    for word in reversed(line["words"])
                    if word.get("end") is not None
                ),
                None,
            )
            if first_word is not None:
                line["start"] = min(line["start"], first_word["start"])
                line["startFrame"] = min(line["startFrame"], first_word["startFrame"])
            if last_word is not None:
                line["end"] = max(line["end"], last_word["end"])
                line["endFrame"] = max(line["endFrame"], last_word["endFrame"])
        del line["matchCount"]
        del line["tokenCount"]

    return line_timings


def transcript_segments_to_lines(result: dict, fps: int) -> list[dict]:
    lines = []
    group = 0
    for segment in result.get("segments", []):
        text = segment.get("text", "").strip()
        if not text:
            continue

        words = []
        for word in segment.get("words", []):
            word_text = word.get("word", "").strip()
            if not word_text:
                continue

            start = round(float(word["start"]), 3)
            end = round(float(word["end"]), 3)
            words.append(
                {
                    "text": word_text,
                    "start": start,
                    "end": end,
                    "startFrame": max(0, int(round(start * fps))),
                    "endFrame": max(int(round(start * fps)) + 1, int(round(end * fps))),
                }
            )

        if not words:
            continue

        start = round(float(segment["start"]), 3)
        end = round(float(segment["end"]), 3)
        lines.append(
            {
                "text": text,
                "group": group,
                "confidence": round(float(segment.get("avg_logprob", 0.0) + 1), 3),
                "start": start,
                "end": end,
                "startFrame": max(0, int(round(start * fps))),
                "endFrame": max(int(round(start * fps)) + 1, int(round(end * fps))),
                "words": words,
            }
        )

    return lines


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--transcript", required=True)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--title", required=True)
    parser.add_argument("--lyrics", required=False)
    args = parser.parse_args()

    audio_path = Path(args.audio).resolve()
    output_path = Path(args.output).resolve()
    transcript_path = Path(args.transcript).resolve()
    lyrics_path = Path(args.lyrics).resolve() if args.lyrics else None

    output_path.parent.mkdir(parents=True, exist_ok=True)
    transcript_path.parent.mkdir(parents=True, exist_ok=True)

    lines = parse_lyrics(lyrics_path) if lyrics_path else []
    duration_seconds = get_duration_seconds(audio_path)
    duration_frames = math.ceil(duration_seconds * args.fps)

    print("Transcribing audio for lyric timing...")
    transcript = transcribe_audio(audio_path, lines)
    transcript_path.write_text(json.dumps(transcript, indent=2), encoding="utf-8")

    if lyrics_path:
        transcript_tokens = flatten_transcript_words(transcript)
        lyric_tokens = build_lyric_tokens(lines)
        mapping = initial_alignment(lyric_tokens, transcript_tokens)
        mapping = refine_alignment(lyric_tokens, transcript_tokens, mapping)
        line_word_timings = build_line_word_timings(
            lines=lines,
            lyric_tokens=lyric_tokens,
            transcript_tokens=transcript_tokens,
            mapping=mapping,
            fps=args.fps,
        )
        line_timings = build_line_timings(
            lines=lines,
            lyric_tokens=lyric_tokens,
            transcript_tokens=transcript_tokens,
            mapping=mapping,
            line_word_timings=line_word_timings,
            duration_seconds=duration_seconds,
            fps=args.fps,
        )
        lyrics_source = "uploaded"
    else:
        line_timings = transcript_segments_to_lines(transcript, args.fps)
        lyrics_source = "transcribed"

    payload = {
        "title": args.title,
        "audioFileName": Path(args.audio).name,
        "fps": args.fps,
        "durationInFrames": duration_frames,
        "durationInSeconds": round(duration_seconds, 3),
        "lyricsSource": lyrics_source,
        "lines": line_timings,
    }
    output_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Generated timings for {len(line_timings)} lyric lines.")


if __name__ == "__main__":
    main()
