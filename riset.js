 const LINE_PATTERN = /^(?!\s*;)([a-zA-Z]+)\s*=\s*(\d+(?:\s+\d+)*)\s*$/gm;

    // Contoh default (Windows 95/98 style)
    const DEFAULT_EXAMPLE = `[Control Panel\\Colors]
ActiveTitle=0 0 128
;Background=0 128 128
Hilight=0 0 128
HilightText=255 255 255
TitleText=255 255 255
Window=255 255 255
WindowText=0 0 0
Scrollbar=192 192 192
InactiveTitle=128 128 128
Menu=192 192 192
WindowFrame=0 0 0
MenuText=0 0 0
ActiveBorder=192 192 192
InactiveBorder=192 192 192
AppWorkspace=128 128 128
ButtonFace=192 192 192
ButtonShadow=128 128 128
GrayText=128 128 128
ButtonText=0 0 0
InactiveTitleText=192 192 192
ButtonHilight=255 255 255
ButtonDkShadow=0 0 0
ButtonLight=192 192 192
InfoText=0 0 0
InfoWindow=255 255 225`;

    // Fungsi konversi RGB string "r g b" ke HEX
    function rgbStringToHex(rgbStr) {
		// return `rgb(${rgbStr})`
        const parts = rgbStr.trim().split(/\s+/);
        if (parts.length !== 3) return null;
        const r = parseInt(parts[0], 10);
        const g = parseInt(parts[1], 10);
        const b = parseInt(parts[2], 10);
        if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
        if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) return null;
        return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    }

    // Parse teks dan return Map/Dict { key: { rgb, hex } }
    function parseColorScheme(text) {
        const result = {}; // pakai Map biar urutan retain
        let match;
        // Reset lastIndex karena pattern global
        LINE_PATTERN.lastIndex = 0;
        while ((match = LINE_PATTERN.exec(text)) !== null) {
            const key = match[1];
            const rgbValue = match[2]; // string "0 0 128"
            const hex = rgbStringToHex(rgbValue);
            if (hex) {
                result[key] = hex;
            } else {
                // fallback kalau format RGB salah
                result[key] = 'invalid' ;
            }
        }
        return result;
    }
var props = parseColorScheme(DEFAULT_EXAMPLE);
console.log(props);

function getProp(key) {
    return props[key];
}

async function apply2(theme) {
	// debugger;
	document.getElementById('parent').innerHTML = ''
    // Implementation for applying theme
	var response = await fetch(theme);
	var txt = await response.text();
	props = parseColorScheme(txt);


	/**
	 * @param {number} border_size 
	 * @param {string} svg_contents
	 * @returns {string}
	 */
	function border_image(border_size, svg_contents) {
		var base_size = 8;
		var border_size = border_size;
		var scale = 1;
		var slice_size = border_size * scale;
		var view_size = base_size * scale;
		// transform causes janky buggy garbage
		// var svg = `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="${view_size}px" height="${view_size}px" viewBox="0 0 ${view_size} ${view_size}">
		// 	<g transform="scale(${scale})">
		// 		${svg_contents}
		// 	</g>
		// </svg>`;
		// var svg = `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="${view_size}px" height="${view_size}px" viewBox="0 0 ${view_size} ${view_size}">
		// 	${svg_contents.replace(/(d|x|y|width|height|stroke-width)="[^"]*"/g, (attr) => attr.replace(/\d+/g, (n) => `${Number(n) * scale}`))}
		// </svg>`;
		// view_size = border_size * 
		var svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${view_size}px' height='${view_size}px'>
		${svg_contents}
		</svg>`;
		svg = svg.replace(/>\s*</g, '><');
		var svg2 = svg // svg.replace(/"/g, "'")
		    // .replace(/\s+/g, " ")
			// .replace(/%/g, "%25")
		    // .replace(/\s+/g, "%20")
			.replace(/#/g, "%23")
			// .replace(/</g, "%3c")
			// .replace(/>/g, "%3e")
			;
			// ${svg_contents.replace(/(d|x|y|width|height|stroke-width)="[^"]*"/g, (attr) => attr.replace(/\d+/g, (n) => `${Number(n) * scale}`))}
		// var url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
		var url = `data:image/svg+xml,${svg2}`;
		// var url = `data:image/svg+xml,${svg}`;
		const result = `url("${url}") ${slice_size} / ${border_size}px`;

		document.getElementById('parent').innerHTML += svg;// `<img class="big" src="${url}" />`;
		// console.log(result);
		return result;
	}

	var button_active_border_image = border_image(2, `
		<path d='M0 0h8v8h-8v-8z' fill='${props.ButtonDkShadow}'/>
		<path d='M1 1h6v6h-6v-6z' fill='${props.ButtonShadow}'/>
		<path d='M2 2h4v4h-4v-4z' fill='${props.ButtonFace}'/>
	`);
	var button_default_active_border_image = border_image(2, `
		<path d='M0 0h8v8h-8v-8z' fill='${props.ButtonDkShadow}'/>
		<path d='M1 1h6v6h-6v-6z' fill='${props.ButtonShadow}'/>
		<path d='M2 2h4v4h-4v-4z' fill='${props.ButtonFace}'/>
		<rect x='0' y='0' width='8' height='8' stroke-width='2' stroke='${props.WindowFrame}' fill='none'/>
	`);
	// TODO: rename
	var button_normal_border_image = border_image(2, `
		<path d='M0 0h7v1h-6v6h-1v-7z' fill='${props.ButtonHilight}'/>
		<path d='M7 0h1v8h-8v-1h7v-7z' fill='${props.ButtonDkShadow}'/>
		<path d='M1 1h5v1h-4v4h-1v-5z' fill='${props.ButtonLight}'/>
		<path d='M6 1h1v6h-6v-1h5v-5z' fill='${props.ButtonShadow}'/>
		<path d='M2 2h4v4h-4v-4z' fill='${props.ButtonFace}'/>
	`);
	var inset_deep_border_image = border_image(2, `
		<path d='M0 0h7v1h-6v6h-1v-7z' fill='${props.ButtonShadow}'/>
		<path d='M7 0h1v8h-8v-1h7v-7z' fill='${props.ButtonHilight}'/>
		<path d='M1 1h5v1h-4v4h-1v-5z' fill='${props.ButtonDkShadow}'/>
		<path d='M6 1h1v6h-6v-1h5v-5z' fill='${props.ButtonLight}'/>
		<path d='M2 2h4v4h-4v-4z' fill='${props.ButtonFace}'/>
	`);
	var button_default_border_image = border_image(3, `
		<path d='M0 0h8v8h-8v-8z' fill='${props.ButtonDkShadow}'/>
		<path d='M1 1h5v1h-4v4h-1v-5z' fill='${props.ButtonHilight}'/>
		<path d='M2 2h3v1h-2v2h-1v-3z' fill='${props.ButtonLight}'/>
		<path d='M5 2h1v4h-4v-1h3v-3z' fill='${props.ButtonShadow}'/>
		<path d='M3 3h2v2h-2v-2z' fill='${props.ButtonFace}'/>
		<rect x='0' y='0' width='8' height='8' stroke-width='2' stroke='${props.WindowFrame}' fill='none'/>
	`);


	const plan = `
:root {
  --preferred-font: "Microsoft Sans Serif";
  --desktop-bg: {AppWorkspace};
  --window-bg: {ButtonFace};
  --window-fg: {ButtonText};
  --lightest: {ButtonHilight};
  /* --lighter: {ButtonAlternateFace}; */
  --light: {};
  --dark: {ButtonShadow};
  /* --darker: {ButtonShadow}; */
  ---darkest: {ButtonDkShadow};
  --input-bg: {Window};
  --input-fg: {WindowText};
  --title-bar-active-bg: {};
  --title-bar-active-fg: {};
  --selection-bg: {Hilight};
  --selection-fg: {HilightText};
  --selection-inverse: {};

  --medium: var(--window-bg);
  --button-bg: var(--window-bg);
  --button-fg: var(--window-fg);
  --title-bar-bg: var(--dark);
  --title-bar-fg: var(--medium);

  button, .button {
	border-width: 1px;
	border-color: transparent;
	border-image: ${button_normal_border_image};
	box-shadow: none;
  }
  button.primary, .button.primary,
  button.focus, .button.focus {
    border-width: 3px;
	border-image:${button_default_border_image} 
  }
  button:active, .button:active, button.active, .button.active {
    border-width: 3px;
	border-image:${button_active_border_image} 
  }
  button.primary:active, .button.primary.active{
    border-width: 2px;
	border-image:${button_active_border_image} 
	}
	.list{
		border-width: 2px;
		box-shadow: none;
		border-image:${inset_deep_border_image} 
	}
}
	`
	const s = plan.replace(/\{([A-Za-z]+)\}/g, (match, prop) => getProp(prop));
	document.getElementById('themed').textContent = s;
	// console.log(s);
}

var themes = document.getElementsByClassName('themer');

for (var i = 0; i < themes.length; i++) {
	var theme = themes[i].getAttribute('data-theme');
	themes[i].addEventListener('click', (e) => apply2(e.target.getAttribute('data-theme')));
};

// Cara encode SVG yang benar (Node.js / Browser)
function encodeSVGToBase64(svgString) {
  // 1. URL-encode karakter berbahaya
  const encoded = encodeURIComponent(svgString)
    // 2. Ganti kode encoding yang tidak kompatibel
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/'/g, '%27')
    .replace(/"/g, '%22');
  
  // 3. Gabungkan dengan prefix
  return `data:image/svg+xml,${encoded}`;
}

// Contoh SVG pattern Windows XP
const svgPattern = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
  <defs>
    <pattern id="xp" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill="#3A6EA5"/>
      <rect width="10" height="10" fill="#2C5794"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#xp)"/>
</svg>`;

var res = encodeSVGToBase64(svgPattern);
document.getElementById('parent').innerHTML += `<img src="${res}" />`;
console.log(res);