import json,torch,soundfile as sf,time,os
from voxcpm import VoxCPM
T=json.load(open('textos.json'));os.makedirs('sale',exist_ok=True);torch.set_num_threads(4)
m=VoxCPM.from_pretrained("openbmb/VoxCPM2",load_denoiser=False)
sr=m.tts_model.sample_rate
V={'grave':"Hombre mexicano de 45 años, narrador de documentales, voz grave y cálida, acento mexicano, muy expresivo",'compa':"Hombre mexicano de 32 años, voz alegre y cercana, acento mexicano, cuenta historias con chispa"}
E={'abre':"habla despacio, con nostalgia y misterio, con pausas",'feria':"emocionado y chistoso, con mucha energía",'cierre':"triste, en voz baja, lento, con silencios"}
for n,d in V.items():
    for k in T:
        torch.manual_seed(7);t=time.time();a=dict(text=f"({d}, {E[k]})"+T[k],cfg_value=2.0,inference_timesteps=10)
        if k!='abre':a.update(text=f"({E[k]})"+T[k],reference_wav_path=f'sale/vox_{n}_abre.wav')
        w=m.generate(**a);sf.write(f'sale/vox_{n}_{k}.wav',w,sr);print(n,k,time.time()-t,len(w)/sr,flush=True)
