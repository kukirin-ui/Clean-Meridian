set -e
D="$HOME/llama.cpp"; O="$D/build-meridian"
echo STEP tools
for p in git cmake clang ninja ccache vulkan-headers vulkan-loader-android shaderc vulkan-tools openssl; do dpkg -s "$p" >/dev/null 2>&1 || NEED="$NEED $p"; done
case "$NEED" in *mesa-*) dpkg -s x11-repo >/dev/null 2>&1 || pkg install -y x11-repo;; esac
[ -z "$NEED" ] || echo "Installing:$NEED"
for p in $NEED; do pkg install -y "$p" || echo "NOTE $p is not in your repositories"; done
echo STEP source
if [ -d "$D/.git" ]; then cd "$D"; git remote set-url origin 'https://github.com/ggml-org/llama.cpp'; else git clone --depth 1 'https://github.com/ggml-org/llama.cpp' "$D"; cd "$D"; fi
git fetch --depth 1 origin 'master' && git checkout -q FETCH_HEAD
echo "COMMIT $(git rev-parse --short HEAD)"
echo STEP configure
cmake -S . -B "$O" -G 'Ninja' -DCMAKE_BUILD_TYPE='Release' -DGGML_CCACHE=ON -DGGML_LTO=OFF -DBUILD_SHARED_LIBS=ON -DGGML_STATIC=OFF -DGGML_NATIVE=OFF -DGGML_CPU_ARM_ARCH='armv8.6-a+dotprod+i8mm' -DGGML_CPU_KLEIDIAI=OFF -DGGML_CPU_REPACK=ON -DGGML_OPENMP=ON -DGGML_BACKEND_DL=OFF -DGGML_CPU_ALL_VARIANTS=OFF -DGGML_VULKAN=ON -DVulkan_GLSLC_EXECUTABLE=$PREFIX/bin/glslc -DGGML_VULKAN_VALIDATE=OFF -DGGML_VULKAN_CHECK_RESULTS=OFF -DGGML_VULKAN_DEBUG=OFF -DGGML_VULKAN_MEMORY_DEBUG=OFF -DGGML_OPENCL=OFF -DLLAMA_BUILD_SERVER=ON -DLLAMA_OPENSSL=ON -DLLAMA_SANITIZE_ADDRESS=OFF -DLLAMA_SANITIZE_UNDEFINED=OFF -DLLAMA_SANITIZE_THREAD=OFF -DLLAMA_FATAL_WARNINGS=OFF -DLLAMA_BUILD_TESTS=OFF -DLLAMA_BUILD_EXAMPLES=OFF
echo STEP build
cmake --build "$O" -j $(nproc) --target llama-server llama-cli llama-bench
echo STEP install
mkdir -p $HOME/.meridian/bin
for f in "$O"/bin/*; do case "$(basename "$f")" in llama-*|test-*|*.so) cp -f "$f" $HOME/.meridian/bin/;; esac; done
find "$O" -name "*.so" -exec cp -f {} $HOME/.meridian/bin/ \; 2>/dev/null || true
$HOME/.meridian/bin/llama-server --version 2>&1 | head -n 3 || true
echo STEP done