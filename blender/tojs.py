import base64,glob,os
os.chdir('C:/Users/user/red-sunday-1915/build')
for f in glob.glob('c_*.glb'):open(f[:-4]+'.js','w').write('export default "'+base64.b64encode(open(f,'rb').read()).decode()+'";\n')
if os.path.exists('quarter.glb'):open('quarter-model.js','w').write('export default "'+base64.b64encode(open('quarter.glb','rb').read()).decode()+'";\n')
