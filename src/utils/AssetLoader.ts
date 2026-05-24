import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache: Record<string, THREE.Group> = {};

export const loadModel = (url: string): Promise<THREE.Group> => {
  return new Promise((resolve, reject) => {
    if (cache[url]) {
      resolve(cache[url].clone());
      return;
    }
    loader.load(
      url,
      (gltf) => {
        gltf.scene.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        cache[url] = gltf.scene;
        resolve(gltf.scene.clone());
      },
      undefined,
      (error) => {
        console.error(`Error loading model from ${url}:`, error);
        reject(error);
      }
    );
  });
};
