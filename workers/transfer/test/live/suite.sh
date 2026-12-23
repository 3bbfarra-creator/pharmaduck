cd /home/user/pharmaduck/workers/transfer
D=$(mktemp -d); node test/quack.mjs $(seq -s, 1 20),18b >$D/1 & node test/quack.mjs $(seq -s, 21 45),23b >$D/2 & node test/quack.mjs $(seq -s, 46 120) >$D/3 & wait
grep -h -A1 FAIL $D/*; tail -qn1 $D/*
