
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  ShaderMaterial,
} from "three";

/**
 * Fountain of Life — Protective Energy Dome
 */
export function createDomeMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,

    uniforms: {
      uTime: { value: 0 },
      uInfluence: { value: 0 },
      uColor: { value: new Color("#55dfff") },
    },

    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = position;

        gl_Position =
          projectionMatrix *
          modelViewMatrix *
          vec4(position, 1.0);
      }
    `,

    fragmentShader: `
      uniform float uTime;
      uniform float uInfluence;
      uniform vec3 uColor;

      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        float fresnel = pow(
          1.0 - abs(
            dot(
              normalize(vNormal),
              vec3(0.0, 0.0, 1.0)
            )
          ),
          2.2
        );

        float wave =
          0.5 +
          0.5 * sin(vPosition.y * 2.6 - uTime * 1.8);

        float pulse =
          0.72 +
          0.28 * sin(uTime * 1.25);

        float alpha =
          (0.055 + fresnel * 0.24 + wave * 0.025) * pulse;

        alpha *= 0.75 + 0.25 * uInfluence;

        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

/**
 * Fountain of Life — Animated Basin Water
 */
export function createWaterMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,

    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.5 },
    },

    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPosition;

      void main() {
        vUv = uv;
        vPosition = position;

        gl_Position =
          projectionMatrix *
          modelViewMatrix *
          vec4(position, 1.0);
      }
    `,

    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;

      varying vec2 vUv;
      varying vec3 vPosition;

      void main() {
        float rippleA =
          sin(vUv.x * 34.0 + uTime * 2.2) *
          cos(vUv.y * 25.0 - uTime * 1.7);

        float rippleB =
          sin((vUv.x + vUv.y) * 52.0 - uTime * 3.1);

        float shimmer =
          0.5 +
          0.5 * (rippleA * 0.55 + rippleB * 0.45);

        vec3 deep = vec3(0.015, 0.16, 0.24);
        vec3 bright = vec3(0.12, 0.78, 0.94);

        vec3 color =
          mix(deep, bright, shimmer * 0.7 + 0.15);

        float alpha = 0.68 + shimmer * 0.2;

        gl_FragColor = vec4(
          color,
          alpha * uIntensity
        );
      }
    `,
  });
}

/**
 * Fountain of Life — Central Water Geyser
 */
export function createGeyserMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,

    uniforms: {
      uTime: { value: 0 },
      uStrength: { value: 0 },
    },

    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPosition;

      void main() {
        vUv = uv;
        vPosition = position;

        gl_Position =
          projectionMatrix *
          modelViewMatrix *
          vec4(position, 1.0);
      }
    `,

    fragmentShader: `
      uniform float uTime;
      uniform float uStrength;

      varying vec2 vUv;
      varying vec3 vPosition;

      void main() {
        float centerGlow =
          1.0 - smoothstep(
            0.05,
            0.48,
            abs(vUv.x - 0.5)
          );

        float turbulence =
          0.72 +
          0.28 * sin(
            vUv.y * 24.0 -
            uTime * 5.0 +
            sin(vUv.y * 13.0)
          );

        float taper =
          smoothstep(0.0, 0.12, vUv.y) *
          (1.0 - smoothstep(0.78, 1.0, vUv.y));

        float alpha =
          centerGlow *
          turbulence *
          taper *
          uStrength;

        vec3 color =
          mix(
            vec3(0.02, 0.42, 0.65),
            vec3(0.45, 0.95, 1.0),
            vUv.y
          );

        gl_FragColor = vec4(
          color,
          alpha * 0.8
        );
      }
    `,
  });
}
