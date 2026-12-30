from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=150000000
for name in ['plan','google']:
 im=Image.open('research/plan.jpg').crop((4800,1750,8250,7480)).resize((1150,1910),Image.Resampling.LANCZOS) if name=='plan' else Image.open('research/google-page.jpg')
 white=Image.open('qa/white-'+name+'.png')
 mask=white.getchannel('A').point(lambda v:int(v*.53))
 im.paste(white,mask=mask)
 if name=='google':im=im.crop((445,75,1450,1295))
 im.thumbnail((910,1250))
 im.save('qa/overlay-'+name+'.jpg',quality=94)
