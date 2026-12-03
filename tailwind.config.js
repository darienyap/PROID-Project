export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { navy:'#14243A', deep:'#1D3557', ink:'#0B1626', teal:'#20B8A5', violet:'#8B72D9', coral:'#FF8066', pink:'#D677A8', mist:'#F5F7FA' },
    fontFamily: { sans:['Inter','system-ui','sans-serif'], display:['"Space Grotesk"','Inter','sans-serif'] },
    keyframes: {
      fadeUp:{ '0%':{opacity:0,transform:'translateY(14px)'}, '100%':{opacity:1,transform:'none'} },
      pop:{ '0%':{opacity:0,transform:'scale(.85)'}, '60%':{transform:'scale(1.06)'}, '100%':{opacity:1,transform:'scale(1)'} },
      popOut:{ '0%':{opacity:1,transform:'scale(1)'}, '100%':{opacity:0,transform:'translateY(8px) scale(.92)'} },
      float:{ '0%,100%':{transform:'translateY(0)'}, '50%':{transform:'translateY(-8px)'} },
      glow:{ '0%,100%':{opacity:.5}, '50%':{opacity:1} },
      shake:{ '0%,100%':{transform:'none'}, '25%':{transform:'translateX(-5px)'}, '75%':{transform:'translateX(5px)'} },
      drift:{ '0%':{transform:'translate(0,0)'}, '50%':{transform:'translate(12px,-10px)'}, '100%':{transform:'translate(0,0)'} },
    },
    animation: { fadeUp:'fadeUp .5s ease both', pop:'pop .5s ease both', popOut:'popOut .25s ease-in both', float:'float 5s ease-in-out infinite', glow:'glow 3s ease-in-out infinite', shake:'shake .35s', drift:'drift 9s ease-in-out infinite' },
  } },
  plugins: [],
}
