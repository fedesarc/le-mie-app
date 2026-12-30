import struct,json,sys,os
for f in sys.argv[1:]:
    b=open(f,'rb').read();n=struct.unpack('<I',b[:4])[0]
    for k,p,l in json.loads(b[4:4+n]):open(f'flac/{k}.flac','wb').write(b[4+n+p:4+n+p+l])
print(len(os.listdir('flac')))
