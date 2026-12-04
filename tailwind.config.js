export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    /* Bright, pastel "candy" theme. The site was first built dark, so `white`, `black` and `slate` are remapped here:
       `text-white` / `bg-white/10` now mean dark plum text / a soft plum tint on the light background.
       Use `snow` for a real white surface and `base` for the page background. */
    colors: {
      ink:'#2E1F4F', base:'#FFF6FB', snow:'#FFFFFF', navy:'#FFFFFF', deep:'#F3EDFF', mist:'#F5F7FA',
      teal:'#12B3A4', violet:'#8B5CF6', coral:'#FF6B7A', pink:'#F06BB0', sun:'#FFC94D',
      white:'#2E1F4F', black:'#7C5CCF',
      slate:{ 100:'#2E1F4F', 200:'#3B2D5E', 300:'#504471', 400:'#6B6190', 500:'#8E86AD', 600:'#D6CDEE', 700:'#E9E1FA' },
      emerald:{ 100:'#065F46', 200:'#047857', 300:'#059669', 400:'#10B981', 500:'#10B981' },
      amber:{ 100:'#7C3A0A', 200:'#92400E', 300:'#B45309', 400:'#F59E0B', 500:'#F59E0B' },
      sky:{ 200:'#0369A1' },
    },
    fontFamily: { sans:['Nunito','system-ui','sans-serif'], display:['Fredoka','Nunito','sans-serif'] },
    keyframes: {
      fadeUp:{ '0%':{opacity:0,transform:'translateY(14px)'}, '100%':{opacity:1,transform:'none'} },
      pop:{ '0%':{opacity:0,transform:'scale(.85)'}, '60%':{transform:'scale(1.06)'}, '100%':{opacity:1,transform:'scale(1)'} },
      popOut:{ '0%':{opacity:1,transform:'scale(1)'}, '100%':{opacity:0,transform:'translateY(8px) scale(.92)'} },
      float:{ '0%,100%':{transform:'translateY(0)'}, '50%':{transform:'translateY(-8px)'} },
      glow:{ '0%,100%':{opacity:.5}, '50%':{opacity:1} },
      shake:{ '0%,100%':{transform:'none'}, '25%':{transform:'translateX(-5px)'}, '75%':{transform:'translateX(5px)'} },
      drift:{ '0%':{transform:'translate(0,0)'}, '50%':{transform:'translate(12px,-10px)'}, '100%':{transform:'translate(0,0)'} },
      wave:{ '0%,60%,100%':{transform:'rotate(0)'}, '10%,30%':{transform:'rotate(-22deg)'}, '20%,40%':{transform:'rotate(10deg)'} },
      bob:{ '0%,100%':{transform:'translateY(0) rotate(0)'}, '50%':{transform:'translateY(-4px) rotate(-2deg)'} },
      blink:{ '0%,92%,100%':{transform:'scaleY(1)'}, '96%':{transform:'scaleY(.1)'} },
    },
    animation: { fadeUp:'fadeUp .5s ease both', pop:'pop .5s ease both', popOut:'popOut .25s ease-in both', float:'float 5s ease-in-out infinite', glow:'glow 3s ease-in-out infinite', shake:'shake .35s', drift:'drift 9s ease-in-out infinite', wave:'wave 2.4s ease-in-out infinite', bob:'bob 3s ease-in-out infinite', blink:'blink 4s infinite' },
  } },
  plugins: [],
}
