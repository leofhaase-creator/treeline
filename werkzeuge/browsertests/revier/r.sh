#!/bin/bash
curl -s --max-time ${T:-590} --data-binary @- localhost:9900; echo
