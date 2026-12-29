"""Recover approximate camera poses from watermarked 912×513 preview frames.
XYZ landmarks in metres followed by coordinates measured on the original frame.
No roll, principal point at centre, no distortion terms. Do not infer survey
accuracy from the in-sample residuals.
"""
from math import atan2, tan, sqrt, pi
import numpy as np
from scipy.optimize import least_squares
import json
from pathlib import Path

frames={
 '001':([302,104,224,41,30,7,47],[
 [-170,31.55,127,33,247],[87.5,31.55,127,237,328],[87.5,31.55,109,282,316],
 [54.87,31.55,77.5,311,291],[54.87,31.55,57.8,348,284],
 [65.90,31.55,26.3,394,273],[65.90,31.55,6.7,424,268],
 [106.8,31.55,-25.8,542,266],[106.8,31.55,-43.5,565,261],
 [165,33.95,-76.4,695,268],[165,33.95,-93.9,720,262],
 [163,14.6,-25.7,650,316],[149,2.54,37,541,374],
 [123.5,15.7,142.5,250,411],[180.9,15.7,142.5,356,467],
 [210,0,-11.75,713,390],[54,6,140,162,384],
 ]),
 '158':([18,91,370,15,31,77,40],[
 [87.5,31.55,127,660,287],[87.5,31.55,109,650,274],[87.5,4.8,127,654,361],
 [54.87,31.55,77.5,552,246],[54.87,31.55,57.8,544,237],
 [-64.3,31.55,77.5,232,243],[-64.3,31.55,26.3,287,225],
 [65.90,31.55,26.3,552,226],[165,33.95,-76.4,707,203],[-103,33,-76,287,198],
 [163,14.6,-25.7,732,245],[123.5,15.7,142.5,792,355],[123.5,15.7,199.2,900,439],
 [-6.8,4.8,125.5,366,355],[54,6,140,566,376],
 [210,0,-11.75,856,282]
 ]),
 '316':([15,96,-455,16,25,-72,42],[
 [-102.2,26.5,-211.4,805,314],[-22.4,26.5,-211.4,555,314],
 [-22.4,26.5,-187.7,552,295],[-102.2,26.5,-187.7,781,295],
 [-22.4,26.5,-259.1,578,376],[-102.2,26.5,-259.1,900,378],
 [-22.4,26.5,-235.6,566,343],[-22.4,26.5,-306.7,637,466],
 [48.1,15.1,-279.6,293,446],[91.5,15.1,-279.6,119,445],
 [48.1,15.1,-233.4,330,374],[91.5,15.1,-233.4,191,374],
 [165,33.95,-93.9,159,228],[-103,33,-93.9,691,226],
 [-170,31.55,109,694,179],[87.5,31.55,109,368,180],
 [16,8.98,-215,436,367]
 ])
}
def solve(params, landmarks):
 x,y,z,a,b,c,f=params
 initial=[x,y,z,atan2(a-x,z-c),atan2(b-y,sqrt((a-x)**2+(z-c)**2)),f]
 points=np.array(landmarks)
 def err(p):
  x,y,z,az,el,f=p
  X,Y,Z=(points[:,:3]-[x,y,z]).T
  u,v=X*np.cos(az)+Z*np.sin(az),X*np.sin(az)-Z*np.cos(az)
  k=256.5/tan(pi*f/360)/(v*np.cos(el)+Y*np.sin(el))
  prediction=np.array([456+k*u,256.5-k*(Y*np.cos(el)-v*np.sin(el))]).T
  return (prediction-points[:,3:]).ravel()
 result=least_squares(err,initial,loss='soft_l1',f_scale=3,bounds=([-1300,0,-1300,-7,-1.4,14],[1300,500,1300,7,.3,85]))
 x,y,z,az,el,f=result.x
 errors=np.linalg.norm(err(result.x).reshape(-1,2),axis=1)
 eye=np.array([x,y,z])
 aim=eye+np.array([np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)])*300
 return dict(camera=[eye.round(4).tolist(),aim.round(4).tolist(),round(f,4)],n=len(points),median_px=round(np.median(errors),2),max_px=round(max(errors),2),errors_px=errors.round(1).tolist())
out={k:solve(*v) for k,v in frames.items()}
print(json.dumps(out,ensure_ascii=False))
Path('qa/cameras.json').write_text(json.dumps(out,indent=2))
