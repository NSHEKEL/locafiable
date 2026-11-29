from PIL import Image, ImageDraw
import os
def draw(sz):
    S=sz*4
    im=Image.new("RGBA",(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle([0,0,S-1,S-1],radius=int(S*.22),fill=(11,46,79,255))
    # roof
    cx=S/2
    d.polygon([(S*.18,S*.50),(cx,S*.22),(S*.82,S*.50),(S*.74,S*.50),(cx,S*.32),(S*.26,S*.50)],fill=(255,255,255,255))
    # body
    d.rounded_rectangle([S*.29,S*.47,S*.71,S*.78],radius=int(S*.04),fill=(16,163,127,255))
    # check
    w=int(S*.055)
    d.line([(S*.38,S*.62),(S*.47,S*.70),(S*.63,S*.54)],fill=(255,255,255,255),width=w,joint="curve")
    # gold dot (key/trust)
    d.ellipse([S*.66,S*.24,S*.76,S*.34],fill=(232,163,61,255))
    return im.resize((sz,sz),Image.LANCZOS)
base="android/app/src/main/res"
for n,s in {"mdpi":48,"hdpi":72,"xhdpi":96,"xxhdpi":144,"xxxhdpi":192}.items():
    os.makedirs(f"{base}/mipmap-{n}",exist_ok=True); draw(s).save(f"{base}/mipmap-{n}/ic_launcher.png")
draw(512).save("web/icon-512.png"); draw(192).save("web/icon-192.png")
