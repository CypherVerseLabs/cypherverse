import { useMemo, useState } from "react";
import { Button, Tool } from "cyengine";
import { getSceneObjectIdeas } from "../ideas";
import type { SceneObject } from "../scene/objectTypes";
import type { TransformMode } from "../context/transformMode";

type ActivePanel = "add" | "move" | "rotate" | "scale" | "help" | null;
type Vector3 = [number, number, number];

type Props = {
  panel: ActivePanel;
  selectedObject?: SceneObject;
  transformMode: TransformMode;
  setTransformMode: (mode: TransformMode) => void;
  updateTransform: (id: string, transform: Partial<SceneObject["transform"]>) => void;
  addIdea: (type: string) => void;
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
  onClose,
}: Props) {
  const [page, setPage] = useState(0);
  const ideas = useMemo(
    () => getSceneObjectIdeas().filter((idea) =>
      ["ground", "cloudySky", "rain", "toxicGass", "transparentFloor",
       "speakerRadio", "videoPlayer", "youtubePlayer", "probe", "cyrus"].includes(idea.id)
    ),
    []
  );
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(ideas.length / pageSize));
  const visibleIdeas = ideas.slice(page * pageSize, (page + 1) * pageSize);

  if (!panel || panel === "help") return null;

  if (panel === "add") {
    return (
      <Tool name="CypherVerse Add Ideas" icon="plus" pos={[0.72, -0.28]} disableDraggable>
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
      </Tool>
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
    <Tool name={`CypherVerse ${panel}`} icon="move" pos={[0.72, -0.28]} disableDraggable>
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
    </Tool>
  );
}
