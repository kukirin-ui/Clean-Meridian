#!/data/data/com.termux/files/usr/bin/sh
# Meridian's voice and ears, set up once in Termux (3.0.00). Run from the repository: sh tools/voice/setup.sh
# What it installs (all offline once installed; nothing leaves the phone afterwards):
#   voice:     Kokoro 82M (int8 ONNX, Apache-2.0) with python-onnxruntime; espeak-ng for the phonemes; play-audio for sound
#   listening: whisper.cpp built here (MIT), model base.en; ffmpeg to read the recording; Termux:API for the microphone
# Downloads (only now, only from these places): GitHub (Kokoro, whisper.cpp), Hugging Face (the whisper model, through
# whisper.cpp's own download script). About 250 MB. Run it again any time: what is there is kept.
set -e
H="$HOME/.meridian/voice"
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$H"

echo "1/5 packages"
pkg install -y python python-numpy python-onnxruntime espeak play-audio sox ffmpeg termux-api git cmake clang make >/dev/null

echo "2/5 the voice (Kokoro)"
get() {   # url file sha256
  if [ -f "$H/$2" ] && [ "$(sha256sum "$H/$2" | cut -d' ' -f1)" = "$3" ]; then return 0; fi
  curl -fL --retry 3 -o "$H/$2.part" "$1"
  [ "$(sha256sum "$H/$2.part" | cut -d' ' -f1)" = "$3" ] || { echo "Checksum of $2 does not match; not used." >&2; rm -f "$H/$2.part"; exit 1; }
  mv "$H/$2.part" "$H/$2"
}
K=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
get "$K/kokoro-v1.0.int8.onnx" kokoro-v1.0.int8.onnx 6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb
get "$K/voices-v1.0.bin" voices-v1.0.bin bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
cp "$HERE/meridian_voiced.py" "$HERE/kokoro-vocab.json" "$H/"
install -m 755 "$HERE/meridian-voice" "$PREFIX/bin/meridian-voice"

echo "3/5 listening (whisper.cpp, built here: a few minutes the first time)"
if [ ! -d "$H/whisper.cpp/.git" ]; then git clone --depth 1 https://github.com/ggml-org/whisper.cpp "$H/whisper.cpp"; fi
( cd "$H/whisper.cpp" && cmake -B build -DCMAKE_BUILD_TYPE=Release -DWHISPER_BUILD_TESTS=OFF >/dev/null && cmake --build build -j "$(nproc)" --target whisper-cli >/dev/null )

echo "4/5 the listening model (base.en)"
if [ ! -f "$H/ggml-base.en.bin" ]; then
  ( cd "$H/whisper.cpp" && sh ./models/download-ggml-model.sh base.en >/dev/null ) && mv "$H/whisper.cpp/models/ggml-base.en.bin" "$H/ggml-base.en.bin"
fi

echo "5/5 test"
meridian-voice status
meridian-voice say "Hello. This is Meridian's voice. Everything runs on this phone."
echo "If you heard it, the voice works. For listening: meridian-voice listen start, speak, meridian-voice listen stop."
echo "Android asks once for the microphone (Termux:API)."
