# live.sh q1 q2 … : each question on the test site's worker, side by side
cd /tmp/claude-0/s/344970105039/scratchpad/loc; export NODE_USE_ENV_PROXY=1 BASE=https://pharmaduck-transfer-test.pharmaduck.workers.dev
for q in "$@"; do timeout 110 node ask.mjs "$q" 1 2>&1 | grep -v -i "warning" & done; wait
