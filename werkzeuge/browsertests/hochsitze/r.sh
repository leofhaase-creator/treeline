#!/bin/bash
# r.sh PORT < code
curl -s --noproxy '*' --max-time 590 --data-binary @- http://127.0.0.1:$1/
