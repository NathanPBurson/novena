import sys
from rembg import remove,new_session
from PIL import Image
s=new_session('u2net')
for k in sys.argv[1:]:
    im=Image.open('src/%s.jpg'%k).convert('RGB');im.thumbnail((1400,1400))
    o=remove(im,session=s);o.save('cut/%s.png'%k)
