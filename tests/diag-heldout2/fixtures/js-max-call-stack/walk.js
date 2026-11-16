function countFiles(dir) {
  // bug: recurses into the same directory object forever
  return 1 + countFiles(dir);
}

console.log(countFiles({ name: "/sdcard/Download" }));
