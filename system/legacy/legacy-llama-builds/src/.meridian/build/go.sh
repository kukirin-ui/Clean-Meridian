cd $HOME/.meridian/build
echo $$ > pid
termux-wake-lock 2>/dev/null
echo "RUNNING $(date +%s)" > state
sh run.sh > log 2>&1; c=$?
echo "EXIT $c $(date +%s)" > state
rm -f pid
termux-wake-unlock 2>/dev/null
