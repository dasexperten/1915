timeout 75 node shots.mjs '[["s2",3,-104,-1.4,0.12,0,0],["s3",9,-184,0.5,0.25,1,0],["s4",2,-224,0,-0.06,1,0],["s5",3,-250,0,-0.1,1,1],["s7",8.4,-272,0.1,-0.05,1,0],["s6",0,-352,0,0.05,1,1]]'
ffmpeg -v error -y -i s2.png -i s3.png -i s4.png -i s5.png -i s7.png -i s6.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[4][5]hstack[c];[a][b][c]vstack=3,scale=1900:-1" D.png
