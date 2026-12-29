#!/bin/bash
# tools/sheet.sh out.png a.png b.png ... : contact sheet, 2 wide, to look at many shots at once
o=$1; shift; python3 - "$o" "$@" <<'P'
import sys,cv2,numpy as np
o,*f=sys.argv[1:]; im=[cv2.imread(x) for x in f]; h,w=im[0].shape[:2]; c=3 if w<h else 2; k=min(1,1500/(w*c)); s=(int(w*k),int(h*k)); im=[cv2.resize(i,s,interpolation=cv2.INTER_AREA) for i in im]
while len(im)%c: im.append(np.zeros_like(im[0]))
cv2.imwrite(o,np.vstack([np.hstack(im[i:i+c]) for i in range(0,len(im),c)]))
P
