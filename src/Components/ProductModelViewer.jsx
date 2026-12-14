import React, { useEffect, useRef, useState } from "react";
import "./ProductModelViewer.css";

// Interactive 3D viewer for a real .glb / .gltf product model.
//
// The Three.js library is loaded once from a CDN at run time, so this file has
// no npm package import and the project builds without an extra install.
// A real model file is still needed for a product to show the 3D tab.
// If the library or the model cannot load, the viewer shows a clear message
// and offers the four-photo view instead.

const THREE_VERSION = "0.170.0";
const CDN = `https://unpkg.com/three@${THREE_VERSION}`;

let threePromise = null;

function loadThree() {
  if (!threePromise) {
    threePromise = (async () => {
      const THREE = await import(
        /* webpackIgnore: true */ `${CDN}/build/three.module.js`
      );
      const { OrbitControls } = await import(
        /* webpackIgnore: true */ `${CDN}/examples/jsm/controls/OrbitControls.js?module`
      );
      const { GLTFLoader } = await import(
        /* webpackIgnore: true */ `${CDN}/examples/jsm/loaders/GLTFLoader.js?module`
      );
      const { DRACOLoader } = await import(
        /* webpackIgnore: true */ `${CDN}/examples/jsm/loaders/DRACOLoader.js?module`
      );
      return { THREE, OrbitControls, GLTFLoader, DRACOLoader };
    })().catch((error) => {
      threePromise = null;
      throw error;
    });
  }
  return threePromise;
}

function ProductModelViewer({ url, productName, colour, onUsePhotos }) {
  const wrapRef = useRef(null);
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Build the scene, load the model and stop everything on unmount.
  useEffect(() => {
    let disposed = false;
    let frame = 0;
    let renderer = null;
    let controls = null;
    let camera = null;
    let scene = null;
    let resizeObserver = null;

    const start = async () => {
      setLoading(true);
      setProgress(0);
      setFailed(false);

      let libs;
      try {
        libs = await loadThree();
      } catch (error) {
        console.error("Three.js could not be loaded:", error);
        if (!disposed) {
          setFailed(true);
          setLoading(false);
        }
        return;
      }
      if (disposed) return;

      const { THREE, OrbitControls, GLTFLoader, DRACOLoader } = libs;
      const mount = mountRef.current;
      if (!mount) return;

      const width = mount.clientWidth || 600;
      const height = mount.clientHeight || 480;

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0xfbf7ee);

      camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.15, 3.6);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      mount.innerHTML = "";
      mount.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      scene.add(new THREE.HemisphereLight(0xfdf8ec, 0x173d32, 0.55));

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
      keyLight.position.set(4, 7, 5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xe8d9b5, 0.45);
      fillLight.position.set(-5, 3, -4);
      scene.add(fillLight);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 1.6;
      controls.maxDistance = 8;
      controls.minPolarAngle = 0.15;
      controls.maxPolarAngle = Math.PI - 0.15;
      controls.target.set(0, 0, 0);
      controls.update();

      cameraRef.current = camera;
      controlsRef.current = controls;

      // A soft shadow under the garment, like the photo studio floor.
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(6, 6),
        new THREE.ShadowMaterial({ opacity: 0.18 })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = -1.15;
      shadow.receiveShadow = true;
      scene.add(shadow);

      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath(`${CDN}/examples/jsm/libs/draco/gltf/`);
      loader.setDRACOLoader(draco);

      loader.load(
        url,
        (gltf) => {
          if (disposed) return;
          const model = gltf.scene;

          model.traverse((node) => {
            if (node.isMesh) {
              node.castShadow = true;
              node.receiveShadow = true;
            }
          });

          // Centre the model and scale every garment to the same size, so a
          // model in metres and one in millimetres both fill the frame.
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const centre = box.getCenter(new THREE.Vector3());
          const largest = Math.max(size.x, size.y, size.z) || 1;
          const scale = 2.4 / largest;

          model.scale.setScalar(scale);
          model.position.set(
            -centre.x * scale,
            -centre.y * scale,
            -centre.z * scale
          );
          scene.add(model);

          setProgress(100);
          setLoading(false);
        },
        (event) => {
          if (!disposed && event && event.total) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        },
        (error) => {
          console.error("3D model failed to load:", error);
          if (!disposed) {
            setFailed(true);
            setLoading(false);
          }
        }
      );

      const animate = () => {
        frame = window.requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => {
          if (!mount || !renderer || !camera) return;
          const nextWidth = mount.clientWidth || width;
          const nextHeight = mount.clientHeight || height;
          camera.aspect = nextWidth / nextHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(nextWidth, nextHeight);
        });
        resizeObserver.observe(mount);
      }
    };

    start();

    return () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      if (resizeObserver) resizeObserver.disconnect();
      if (controls) controls.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
      if (scene) {
        scene.traverse((node) => {
          if (node.geometry) node.geometry.dispose();
          if (node.material) {
            const materials = Array.isArray(node.material)
              ? node.material
              : [node.material];
            materials.forEach((material) => material.dispose());
          }
        });
        scene.clear();
      }
      cameraRef.current = null;
      controlsRef.current = null;
    };
  }, [url]);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(document.fullscreenElement === wrapRef.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const resetView = () => {
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;
    camera.position.set(0, 0.15, 3.6);
    controls.target.set(0, 0, 0);
    camera.lookAt(0, 0, 0);
    controls.update();
  };

  const zoom = (factor) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const camera = controls.object;
    const offset = camera.position.clone().sub(controls.target);
    const distance = Math.min(
      controls.maxDistance,
      Math.max(controls.minDistance, offset.length() * factor)
    );
    camera.position.copy(controls.target).add(offset.setLength(distance));
    controls.update();
  };

  const toggleFullscreen = async () => {
    const node = wrapRef.current;
    if (!node) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (node.requestFullscreen) {
        await node.requestFullscreen();
      }
    } catch (error) {
      console.warn("Full screen is not available:", error.message);
    }
  };

  return (
    <div
      className={"pmv-wrap" + (isFullscreen ? " is-fullscreen" : "")}
      ref={wrapRef}
    >
      <div className="pmv-stage" ref={mountRef} />

      {failed && (
        <div className="pmv-error" role="alert">
          <h3>3D model not available</h3>
          <p>
            The 3D model for this garment could not be loaded. You can still see
            the same product from four angles in the photo view.
          </p>
          {onUsePhotos && (
            <button
              type="button"
              className="btn btn-tantu-primary btn-sm"
              onClick={onUsePhotos}
            >
              View 360° photos
            </button>
          )}
        </div>
      )}

      {loading && !failed && (
        <div className="pmv-loading" role="status" aria-live="polite">
          <span className="pmv-spinner" aria-hidden="true" />
          <span>Loading 3D model...</span>
        </div>
      )}

      <div className="pmv-badges">
        <span className="pmv-badge">Interactive 3D model</span>
        <span className="pmv-badge pmv-badge-muted">
          {colour ? `Design: ${colour}` : "Full 360° rotation"}
        </span>
      </div>

      {!failed && (
        <div className="pmv-toolbar" role="group" aria-label="3D viewer controls">
          <button
            type="button"
            className="pmv-tool"
            onClick={() => zoom(0.8)}
            aria-label="Zoom in 3D model"
          >
            +
          </button>
          <button
            type="button"
            className="pmv-tool"
            onClick={() => zoom(1.25)}
            aria-label="Zoom out 3D model"
          >
            −
          </button>
          <button
            type="button"
            className="pmv-tool pmv-tool-wide"
            onClick={resetView}
            aria-label="Reset 3D camera"
          >
            Reset
          </button>
          <button
            type="button"
            className="pmv-tool"
            onClick={toggleFullscreen}
            aria-label="Open 3D viewer in full screen"
          >
            ⛶
          </button>
        </div>
      )}

      <p className="pmv-hint">Drag to rotate · scroll or pinch to zoom</p>
      <span className="visually-hidden">{productName} interactive 3D view</span>
    </div>
  );
}

export default ProductModelViewer;
