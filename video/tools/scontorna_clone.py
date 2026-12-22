# Scontorno del clone (RobustVideoMatting). Uso: scontorna_clone.py in.mp4 cartella t0 t1 [threads]  (RVM=percorso di rvm_resnet50_fp32.onnx)
# modello: github.com/PeterL1n/RobustVideoMatting releases v1.0.0. Poi: ritaglio + webm con alfa, SEMPRE in bt709 o il clone vira al verde:
# ffmpeg -i X.mov -vf "scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuva420p" -c:v libvpx-vp9 -pix_fmt yuva420p -crf 20 -b:v 0 -auto-alt-ref 0 -colorspace bt709 -color_range tv clone.webm
import sys, os, subprocess, numpy as np, onnxruntime as ort, time
src,out,t0,t1=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]); th=int(sys.argv[5]) if len(sys.argv)>5 else 4
os.makedirs(out,exist_ok=True)
CR=os.environ.get('CROP','800:692:230:944'); W,H=[int(v) for v in CR.split(':')[:2]]  # ritaglia prima: 4 volte più veloce
FPS=os.environ.get('FPS','30')
o=ort.SessionOptions(); o.intra_op_num_threads=th
s=ort.InferenceSession(os.environ.get('RVM','/tmp/rvm/rvm.onnx'),o,providers=['CPUExecutionProvider'])
p=subprocess.Popen(['ffmpeg','-loglevel','error','-ss',str(t0),'-t',str(t1-t0),'-i',src,'-r',FPS,'-vf','crop='+CR,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
e=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-r',FPS,'-i','-','-c:v','prores_ks','-profile:v','4444','-pix_fmt','yuva444p10le','-qscale:v','9',f'{out}/{t0:06.2f}.mov'],stdin=subprocess.PIPE)
r=[np.zeros((1,1,1,1),np.float32)]*4; d=np.array([float(os.environ.get('RID','0.5'))],np.float32); n=0; a=time.time()
while True:
    b=p.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    x=np.frombuffer(b,np.uint8).reshape(H,W,3)
    f,al,*r=s.run(None,{'src':(x.transpose(2,0,1)[None]/255).astype(np.float32),'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':d})
    q=np.concatenate([f[0],al[0]],0).transpose(1,2,0)
    e.stdin.write((np.clip(q,0,1)*255).astype(np.uint8).tobytes()); n+=1
e.stdin.close(); e.wait(); print(n,'fotogrammi',round((time.time()-a)/max(n,1),2),'s/f')
