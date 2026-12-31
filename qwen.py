import json,torch,soundfile as sf,time,os
from qwen_tts import Qwen3TTSModel
T=json.load(open('textos.json'));os.makedirs('sale',exist_ok=True);torch.set_num_threads(4)
V={'grave':"Male narrator, 45 years old, native Mexican Spanish accent from central Mexico, warm deep baritone, close microphone, storyteller like a movie trailer and documentary narrator, very expressive.",
'compa':"Male narrator, 32 years old, native Mexican Spanish accent, bright friendly voice, quick and playful, natural conversational YouTube storyteller, very expressive, smiling."}
E={'abre':"He speaks slowly, with nostalgia and mystery, short dramatic pauses, his voice almost breaks at the end.",'feria':"Excited and funny, lots of energy, shouts the vendor's line like at a street market.",'cierre':"Sad and quiet, slow, heavy silence between sentences, holding back tears."}
m=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign",device_map="cpu",dtype=torch.float32)
R={}
for n,d in V.items():
    torch.manual_seed(7);t=time.time()
    w,sr=m.generate_voice_design(text=T['abre'],language="Spanish",instruct=d+' '+E['abre']);sf.write(f'sale/qwen_{n}_abre.wav',w[0],sr);R[n]=1;print(n,'abre',time.time()-t,len(w[0])/sr,flush=True)
    for k in('feria','cierre'):
        torch.manual_seed(7);w,sr=m.generate_voice_design(text=T[k],language="Spanish",instruct=d+' '+E[k]);sf.write(f'sale/qwen_{n}_{k}_diseno.wav',w[0],sr);print(n,k,time.time()-t,flush=True)
del m
b=Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base",device_map="cpu",dtype=torch.float32)
for n in V:
    for k in('feria','cierre'):
        torch.manual_seed(7);w,sr=b.generate_voice_clone(text=T[k],language="Spanish",ref_audio=f'sale/qwen_{n}_abre.wav',ref_text=T['abre']);sf.write(f'sale/qwen_{n}_{k}_misma.wav',w[0],sr);print('clon',n,k,flush=True)
