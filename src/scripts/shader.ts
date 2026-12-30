export function runShader(canvas: HTMLCanvasElement, button: HTMLButtonElement) {
  const gl = canvas.getContext('webgl');
  if (!gl) throw Error('WebGL unavailable');
  const program = gl.createProgram()!;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}'],
    [gl.FRAGMENT_SHADER, canvas.dataset.fragment!],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) ?? 'Compilation failed');
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? 'Link failed');
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const mouse = gl.getUniformLocation(program, 'u_mouse'),
    time = gl.getUniformLocation(program, 'u_time'),
    size = gl.getUniformLocation(program, 'u_resolution');
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches,
    elapsed = 0,
    last = performance.now(),
    frame = 0;
  gl.uniform2f(mouse, 0.5, 0.5);
  const draw = (now: number) => {
    cancelAnimationFrame(frame);
    if (playing) elapsed += Math.min(100, now - last) * 0.001;
    last = now;
    gl.uniform1f(time, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (playing) frame = requestAnimationFrame(draw);
  };
  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * scale;
    canvas.height = canvas.clientHeight * scale;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    draw(performance.now());
  }).observe(canvas);
  canvas.addEventListener('pointermove', (e) => {
    gl.uniform2f(mouse, e.offsetX / canvas.clientWidth, 1 - e.offsetY / canvas.clientHeight);
    if (!playing) draw(performance.now());
  });
  const update = () => {
    button.textContent = (playing ? button.dataset.pause : button.dataset.play)!;
  };
  update();
  button.onclick = () => {
    playing = !playing;
    last = performance.now();
    update();
    draw(last);
  };
}
