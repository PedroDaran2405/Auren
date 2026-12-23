import torch,time,sys
from diffusers import StableDiffusionXLPipeline,UNet2DConditionModel,EulerDiscreteScheduler
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file
torch.set_num_threads(4)
B="stabilityai/stable-diffusion-xl-base-1.0";D=torch.bfloat16
u=UNet2DConditionModel.from_config(UNet2DConditionModel.load_config(B,subfolder="unet")).to(D)
u.load_state_dict(load_file(hf_hub_download("ByteDance/SDXL-Lightning","sdxl_lightning_4step_unet.safetensors")))
p=StableDiffusionXLPipeline.from_pretrained(B,unet=u,torch_dtype=D,variant="fp16",use_safetensors=True)
p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing="trailing");p.vae.to(torch.float32)
print('listo',flush=True)
import json,os
seen=set()
while not os.path.exists('gen/STOP'):
    for l in open('jobs.txt'):
        l=l.strip()
        if not l or l in seen: continue
        seen.add(l);n,w,h,s,pr=l.split('|',4);t=time.time()
        lat=p(pr,num_inference_steps=4,guidance_scale=0,width=int(w),height=int(h),generator=torch.Generator().manual_seed(int(s)),output_type='latent').images
        with torch.no_grad(): im=p.vae.decode(lat.float()/p.vae.config.scaling_factor).sample
        p.image_processor.postprocess(im.detach())[0].save(f'gen/{n}.png');print(n,round(time.time()-t),flush=True)
    time.sleep(2)
