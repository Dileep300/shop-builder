import subprocess, sys
OUT='/home/user/vid/demo/assets/'
D='scale=2160:1350:flags=lanczos'
P='scale=780:1688:flags=lanczos'
# name: (src, [(start,end,speed)], scale, hold_end_seconds)
S = {
 's01': ('d1-pick', [(0.6,10.6,2.0)], D, 0),
 's02': ('d2-basics', [(0.3,13.6,13.3/6.0)], D, 0),
 's03': ('d3-product', [(0,6.6,3.0),(6.6,24.6,4.0),(24.9,27.6,1.8)], D, 0),
 's04': ('d4-looks', [(1.2,10.9,2.0)], D, 0),
 's05': ('d5-device', [(0.3,7.3,2.0)], D, 0),
 's06': ('p1-buyer', [(0,14.76,14.76/8.5)], P, 0),
 's07': ('p1-buyer', [(14.76,17.3,1.0)], P, 4.46),
 's09': ('d6-dash', [(0.3,8.2,7.9/4.5)], D, 0),
 's10': ('d7-download', [(1.0,6.5,5.5/4.5)], D, 0),
}
for t in ['tattoos','jewelry','home-bakes','beauty','clothing','handmade','shoes','others']:
    S['m-'+t] = ('m-'+t, [(0,5.3,1.0)], 'scale=520:1124:flags=lanczos', 0.3)
for name,(src,segs,sc,hold) in S.items():
    f=[]; labels=''
    for i,(a,b,sp) in enumerate(segs):
        f.append(f'[0:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{sp}[v{i}]'); labels+=f'[v{i}]'
    f.append(f'{labels}concat=n={len(segs)}:v=1:a=0,fps=30,{sc}' + (f',tpad=stop_mode=clone:stop_duration={hold}' if hold else '') + ',format=yuv420p[o]')
    cmd=['ffmpeg','-v','error','-y','-i',src+'.mp4','-filter_complex',';'.join(f),'-map','[o]','-c:v','libx264','-crf','16','-preset','medium','-g','15','-movflags','+faststart',OUT+name+'.mp4']
    subprocess.run(cmd,check=True)
    d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',OUT+name+'.mp4'],capture_output=True,text=True).stdout.strip()
    print(name,d)
