bash "$HOME/.meridian/cmd.sh" </dev/null & p=$!
echo $p > "$HOME/.meridian/pid"
wait $p; rc=$?
rm -f "$HOME/.meridian/pid"
echo $rc > "$HOME/.meridian/code"
