cd "$(dirname "$0")/../.."
printf 'cross\nbattle\nkraken\npad\n' | xargs -P2 -I{} sh -c 'python3 tools/reel/shoot.py {} > /tmp/reel/{}.log 2>&1'
echo done > /tmp/reel/ALL
