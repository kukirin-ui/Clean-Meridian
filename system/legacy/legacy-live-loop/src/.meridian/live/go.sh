cd $HOME/.meridian/live
echo $$ > pid
echo RUNNING > state
sh samp.sh > live 2>/dev/null &
sh run.sh > out 2>&1; c=$?
touch end
echo "EXIT $c" > state
rm -f pid
