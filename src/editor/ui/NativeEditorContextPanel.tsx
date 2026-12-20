import { useMemo, useState } from "react";
import { Button, TextInput } from "cyengine";
import { getSceneObjectIdeas } from "../ideas";
import type { SceneObject } from "../scene/objectTypes";
import type { TransformMode } from "../context/transformMode";

type ActivePanel = "add" | "move" | "rotate" | "scale" | "properties" | "hierarchy" | "help" | null;
type Vector3 = [number, number, number];

type Props = {
  panel: ActivePanel;
  selectedObject?: SceneObject;
  transformMode: TransformMode;
  setTransformMode: (mode: TransformMode) => void;
  updateTransform: (id: string, transform: Partial<SceneObject["transform"]>) => void;
  addIdea: (type: string) => void;
  sceneObjects: SceneObject[];
  selectedId?: string;
  select: (id?: string) => void;
  updateObject: (id: string, changes: Partial<SceneObject>) => void;
  duplicateObject: (id: string) => void;
  removeObject: (id: string) => void;
  onClose: () => void;
};

/**
 * XR contextual controls are presentation only. Idea definitions and
 * object creation remain in the editor registry; transform mutations remain
 * in EditorContext. No parallel scene/selection state is introduced here.
 */
export default function NativeEditorContextPanel({
  panel,
  selectedObject,
  transformMode,
  setTransformMode,
  updateTransform,
  addIdea,
  sceneObjects,
  selectedId,
  select,
  updateObject,
  duplicateObject,
  removeObject,
  onClose,
}: Props) {
  const [page, setPage] = useState(0);
  const ideas = useMemo(
    () => getSceneObjectIdeas(),
    []
  );
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(ideas.length / pageSize));
  const visibleIdeas = ideas.slice(page * pageSize, (page + 1) * pageSize);

  if (!panel) return null;\n\n  if (panel === "help") {\n    return (\n      <group position={[0, 0.05, 0]}>\n        <Button position={[0, 0.18, 0]} width={0.48} fontSize={0.035} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE HELP</Button>\n        <Button position={[0, 0.02, 0]} width={0.8} fontSize={0.028} color="#d8e0eb" textColor="#17202b" outline={false}>SELECT OBJECTS WITH YOUR CONTROLLER</Button>\n        <Button position={[0, -0.12, 0]} width={0.8} fontSize={0.028} color="#d8e0eb" textColor="#17202b" outline={false}>USE MOVE / ROTATE / SCALE TO EDIT</Button>\n        <Button position={[0, -0.26, 0]} width={0.8} fontSize={0.028} color="#d8e0eb" textColor="#17202b" outline={false}>UNDO AND REDO USE EDITOR HISTORY</Button>\n      </group>\n    );\n  }\n\n  if (panel === "hierarchy") {\n    const rows = sceneObjects.slice(0, 10);\n    return (\n      <group>\n        <Button position={[0, 0.2, 0]} width={0.48} fontSize={0.035} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE HIERARCHY</Button>\n        {rows.map((object, index) => (\n          <Button key={object.id} position={[0, 0.05 - index * 0.105, 0]} width={0.75} fontSize={0.025} color={object.id === selectedId ? "#4778d8" : "#d8e0eb"} textColor={object.id === selectedId ? "#ffffff" : "#17202b"} onClick={() => select(object.id)}>\n            {(object.name || object.type).slice(0, 26).toUpperCase()}\n          </Button>\n        ))}\n        {sceneObjects.length > 10 && <Button position={[0, -1.05, 0]} width={0.7} fontSize={0.022} color="#34465a" textColor="#ffffff" outline={false}>SHOWING FIRST 10 OBJECTS</Button>}\n      </group>\n    );\n  }\n\n  if (panel === "properties") {\n    if (!selectedObject) return <Button position={[0, 0, 0]} width={0.6} fontSize={0.03} color="#34465a" textColor="#ffffff" onClick={onClose}>SELECT AN OBJECT · CLOSE</Button>;\n    return (\n      <group>\n        <Button position={[0, 0.2, 0]} width={0.48} fontSize={0.035} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE PROPERTIES</Button>\n        <TextInput position={[0, 0.04, 0]} width={0.72} fontSize={0.035} value={selectedObject.name ?? selectedObject.type} onChange={(name) => updateObject(selectedObject.id, { name })} placeholder="Object name" />\n        <Button position={[-0.2, -0.12, 0]} width={0.34} fontSize={0.026} color={selectedObject.visible === false ? "#4a5360" : "#4778d8"} textColor="#ffffff" onClick={() => updateObject(selectedObject.id, { visible: selectedObject.visible === false })}>{selectedObject.visible === false ? "SHOW" : "HIDE"}</Button>\n        <Button position={[0.2, -0.12, 0]} width={0.34} fontSize={0.026} color={selectedObject.locked ? "#4778d8" : "#4a5360"} textColor="#ffffff" onClick={() => updateObject(selectedObject.id, { locked: !selectedObject.locked })}>{selectedObject.locked ? "UNLOCK" : "LOCK"}</Button>\n        <Button position={[-0.2, -0.28, 0]} width={0.34} fontSize={0.026} color="#34465a" textColor="#ffffff" onClick={() => duplicateObject(selectedObject.id)}>DUPLICATE</Button>\n        <Button position={[0.2, -0.28, 0]} width={0.34} fontSize={0.026} color="#7d3030" textColor="#ffffff" onClick={() => { removeObject(selectedObject.id); onClose(); }}>DELETE</Button>\n      </group>\n    );\n  }

  if (panel === "add") {
    return (
        <group>
          <Button position={[0, 0.18, 0]} width={0.46} fontSize={0.035} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE ADD</Button>
          {visibleIdeas.map((idea, index) => (
            <Button
              key={idea.id}
              position={[(index % 2) * 0.52 - 0.26, 0.02 - Math.floor(index / 2) * 0.13, 0]}
              width={0.43}
              fontSize={0.027}
              color="#d8e0eb"
              textColor="#17202b"
              onClick={() => addIdea(idea.id)}
            >
              {idea.name.toUpperCase()}
            </Button>
          ))}
          <Button position={[-0.28, -0.52, 0]} width={0.35} fontSize={0.025} color="#34465a" textColor="#ffffff" onClick={() => setPage((p) => Math.max(0, p - 1))}>PREVIOUS</Button>
          <Button position={[0.28, -0.52, 0]} width={0.35} fontSize={0.025} color="#34465a" textColor="#ffffff" onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}>NEXT</Button>
          <Button position={[0, -0.64, 0]} width={0.28} fontSize={0.022} color="#26384c" textColor="#ffffff" outline={false}>{`PAGE ${page + 1}/${pageCount}`}</Button>
        </group>
    );
  }

  const mode = panel === "move" ? "translate" : panel;
  const vectorKey = panel === "move" ? "position" : panel === "rotate" ? "rotation" : "scale";
  const values = selectedObject?.transform[vectorKey] as Vector3 | undefined;
  const updateAxis = (axis: number, delta: number) => {
    if (!selectedObject || !values) return;
    const next = [...values] as Vector3;
    next[axis] = Number((next[axis] + delta).toFixed(3));
    updateTransform(selectedObject.id, { [vectorKey]: next });
  };

  return (
      <group>
        <Button position={[0, 0.2, 0]} width={0.48} fontSize={0.035} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE {panel.toUpperCase()}</Button>
        {!selectedObject || !values ? (
          <Button position={[0, 0, 0]} width={0.62} fontSize={0.026} color="#4a5360" textColor="#ffffff" outline={false}>SELECT AN OBJECT</Button>
        ) : (
          <>
            {(["X", "Y", "Z"] as const).map((axis, index) => (
              <group key={axis} position={[0, 0.04 - index * 0.19, 0]}>
                <Button position={[-0.3, 0, 0]} width={0.2} fontSize={0.035} color="#34465a" textColor="#ffffff" outline={false}>{axis}</Button>
                <Button position={[-0.08, 0, 0]} width={0.25} fontSize={0.03} color="#d8e0eb" textColor="#17202b" onClick={() => updateAxis(index, -0.1)}>− 0.1</Button>
                <Button position={[0.19, 0, 0]} width={0.25} fontSize={0.03} color="#d8e0eb" textColor="#17202b" onClick={() => updateAxis(index, 0.1)}>+ 0.1</Button>
              </group>
            ))}
            <Button position={[0, -0.58, 0]} width={0.48} fontSize={0.025} color="#4778d8" textColor="#ffffff" onClick={() => setTransformMode(mode as TransformMode)}>{panel.toUpperCase()} GIZMO ACTIVE</Button>
            <Button position={[0, -0.72, 0]} width={0.48} fontSize={0.024} color="#26384c" textColor="#ffffff" outline={false}>
              {values.map((value) => value.toFixed(2)).join(" / ")}
            </Button>
          </>
        )}
      </group>
  );
}
