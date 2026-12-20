import { useMemo, useState } from "react";
import { Button, TextInput } from "cyengine";
import { getIdeaDefinitions } from "../ideas";
import type { SceneObject } from "../scene/objectTypes";
import type { AnyIdeaDefinition } from "../ideas";
import type { TransformMode } from "../context/transformMode";
import type { Parcel } from "../../parcels/types";

type ActivePanel = "add" | "move" | "rotate" | "scale" | "properties" | "hierarchy" | "deploy" | "help" | null;
type Vector3 = [number, number, number];

type Props = {
  panel: ActivePanel;
  selectedObject?: SceneObject;
  selectedDefinition?: AnyIdeaDefinition;
  transformMode: TransformMode;
  setTransformMode: (mode: TransformMode) => void;
  updateTransform: (id: string, transform: Partial<SceneObject["transform"]>) => void;
  addIdea: (type: string) => void;
  sceneObjects: SceneObject[];
  selectedId?: string;
  select: (id?: string) => void;
  updateObject: (id: string, changes: { name?: string; visible?: boolean; locked?: boolean; props?: Record<string, unknown> }) => void;
  duplicateObject: (id: string) => void;
  removeObject: (id: string) => void;
  parcels: Parcel[];
  parcelsLoading: boolean;
  deployingParcelId: string | null;
  deploymentError: string | null;
  deploymentSuccess: string | null;
  onDeployParcel: (parcel: Parcel) => void;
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
  selectedDefinition,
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
  parcels,
  parcelsLoading,
  deployingParcelId,
  deploymentError,
  deploymentSuccess,
  onDeployParcel,
  onClose,
}: Props) {
  const [page, setPage] = useState(0);
  const [propertyPage, setPropertyPage] = useState(0);
  const [jsonDrafts, setJsonDrafts] = useState<Record<string, string>>({});
  const [confirmParcelId, setConfirmParcelId] = useState<string | null>(null);
  const ideas = useMemo(
    () => getIdeaDefinitions().map((definition) => ({ id: definition.type, name: definition.name })),
    []
  );
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(ideas.length / pageSize));
  const visibleIdeas = ideas.slice(page * pageSize, (page + 1) * pageSize);

  if (!panel) return null;

  if (panel === "help") {
    return (
      <group position={[0, 0.85, 0]}>
        <Button position={[0, 0.18, 0]} width={0.48} fontSize={0.035} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE HELP</Button>
        <Button position={[0, 0.02, 0]} width={0.8} fontSize={0.028} color="#d8e0eb" textColor="#17202b" outline={false}>SELECT OBJECTS WITH YOUR CONTROLLER</Button>
        <Button position={[0, -0.12, 0]} width={0.8} fontSize={0.028} color="#d8e0eb" textColor="#17202b" outline={false}>USE MOVE / ROTATE / SCALE TO EDIT</Button>
        <Button position={[0, -0.26, 0]} width={0.8} fontSize={0.028} color="#d8e0eb" textColor="#17202b" outline={false}>UNDO AND REDO USE EDITOR HISTORY</Button>
      </group>
    );
  }

  if (panel === "hierarchy") {
    const rows = sceneObjects.slice(0, 10);
    return (
      <group>
        <Button position={[0, 0.2, 0]} width={0.48} fontSize={0.035} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE HIERARCHY</Button>
        {rows.map((object, index) => (
          <Button key={object.id} position={[0, 0.05 - index * 0.105, 0]} width={0.75} fontSize={0.025} color={object.id === selectedId ? "#4778d8" : "#d8e0eb"} textColor={object.id === selectedId ? "#ffffff" : "#17202b"} onClick={() => select(object.id)}>
            {(object.name || object.type).slice(0, 26).toUpperCase()}
          </Button>
        ))}
        {sceneObjects.length > 10 && <Button position={[0, -1.05, 0]} width={0.7} fontSize={0.022} color="#34465a" textColor="#ffffff" outline={false}>SHOWING FIRST 10 OBJECTS</Button>}
      </group>
    );
  }

  if (panel === "deploy") {
    const available = parcels.filter((parcel) => !parcel.project);
    return (
      <group position={[0, 0.85, 0]}>
        <Button position={[0, 0.2, 0]} width={0.52} fontSize={0.033} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE DEPLOY</Button>
        {parcelsLoading ? (
          <Button position={[0, 0, 0]} width={0.7} fontSize={0.027} color="#34465a" textColor="#ffffff" outline={false}>LOADING OWNED PARCELS...</Button>
        ) : available.length === 0 ? (
          <Button position={[0, 0, 0]} width={0.78} fontSize={0.026} color="#34465a" textColor="#ffffff" outline={false}>NO AVAILABLE OWNED PARCELS</Button>
        ) : available.slice(0, 6).map((parcel, index) => {
          const label = parcel.name || parcel.estateId || `PARCEL ${parcel.x}, ${parcel.y}`;
          const confirming = confirmParcelId === parcel.id;
          const busy = deployingParcelId === parcel.id;
          return (
            <Button key={parcel.id} position={[0, 0.04 - index * 0.13, 0]} width={0.82} fontSize={0.025} color={confirming ? "#4778d8" : busy ? "#4a5360" : "#d8e0eb"} textColor={confirming || busy ? "#ffffff" : "#17202b"} onClick={() => {
              if (busy) return;
              if (confirming) {
                setConfirmParcelId(null);
                onDeployParcel(parcel);
              } else {
                setConfirmParcelId(parcel.id);
              }
            }}>
              {busy ? "DEPLOYING..." : confirming ? `CONFIRM: ${String(label).slice(0, 20)}` : String(label).slice(0, 28).toUpperCase()}
            </Button>
          );
        })}
        {deploymentError && <Button position={[0, -0.82, 0]} width={0.82} fontSize={0.022} color="#7d3030" textColor="#ffffff" outline={false}>DEPLOYMENT FAILED · CHECK DETAILS</Button>}
        {deploymentSuccess && <Button position={[0, -0.82, 0]} width={0.82} fontSize={0.022} color="#286447" textColor="#ffffff" outline={false}>PROJECT DEPLOYED</Button>}
      </group>
    );
  }

  if (panel === "properties") {
    if (!selectedObject) return <Button position={[0, 0, 0]} width={0.6} fontSize={0.03} color="#34465a" textColor="#ffffff" onClick={onClose}>SELECT AN OBJECT · CLOSE</Button>;
    return (
      <group>
        <Button position={[0, 0.2, 0]} width={0.48} fontSize={0.035} color="#26384c" textColor="#ffffff" onClick={onClose}>CLOSE PROPERTIES</Button>
        <TextInput position={[0, 0.04, 0]} width={0.72} fontSize={0.035} value={selectedObject.name ?? selectedObject.type} onChange={(name) => updateObject(selectedObject.id, { name })} placeholder="Object name" />
        <Button position={[-0.2, -0.12, 0]} width={0.34} fontSize={0.026} color={selectedObject.visible === false ? "#4a5360" : "#4778d8"} textColor="#ffffff" onClick={() => updateObject(selectedObject.id, { visible: selectedObject.visible === false })}>{selectedObject.visible === false ? "SHOW" : "HIDE"}</Button>
        <Button position={[0.2, -0.12, 0]} width={0.34} fontSize={0.026} color={selectedObject.locked ? "#4778d8" : "#4a5360"} textColor="#ffffff" onClick={() => updateObject(selectedObject.id, { locked: !selectedObject.locked })}>{selectedObject.locked ? "UNLOCK" : "LOCK"}</Button>
        <Button position={[-0.2, -0.28, 0]} width={0.34} fontSize={0.026} color="#34465a" textColor="#ffffff" onClick={() => duplicateObject(selectedObject.id)}>DUPLICATE</Button>
        <Button position={[0.2, -0.28, 0]} width={0.34} fontSize={0.026} color="#7d3030" textColor="#ffffff" onClick={() => { removeObject(selectedObject.id); onClose(); }}>DELETE</Button>
        {selectedDefinition?.schema.slice(propertyPage * 4, propertyPage * 4 + 4).map((field, index) => {
          const current = (selectedObject.props as Record<string, unknown>)[field.name];
          const y = -0.46 - index * 0.17;
          const updateValue = (value: unknown) => updateObject(selectedObject.id, {
            props: { ...(selectedObject.props as Record<string, unknown>), [field.name]: value },
          });
          if (field.type === "boolean") {
            return <Button key={field.name} position={[0, y, 0]} width={0.72} fontSize={0.024} color={current ? "#4778d8" : "#4a5360"} textColor="#ffffff" onClick={() => updateValue(!Boolean(current))}>{`${field.label ?? field.name}: ${current ? "ON" : "OFF"}`}</Button>;
          }
          if (["number", "float", "integer", "radius"].includes(field.type)) {
            const number = Number(current ?? 0);
            const step = field.step ?? (field.type === "integer" ? 1 : 0.1);
            const clamp = (value: number) => Math.min(field.max ?? Infinity, Math.max(field.min ?? -Infinity, value));
            return (
              <group key={field.name} position={[0, y, 0]}>
                <Button position={[-0.22, 0, 0]} width={0.34} fontSize={0.022} color="#34465a" textColor="#ffffff" outline={false}>{(field.label ?? field.name).slice(0, 12).toUpperCase()}</Button>
                <Button position={[0.05, 0, 0]} width={0.2} fontSize={0.025} color="#d8e0eb" textColor="#17202b" onClick={() => updateValue(field.type === "integer" ? Math.round(clamp(number - step)) : clamp(number - step))}>−</Button>
                <Button position={[0.27, 0, 0]} width={0.2} fontSize={0.025} color="#d8e0eb" textColor="#17202b" onClick={() => updateValue(field.type === "integer" ? Math.round(clamp(number + step)) : clamp(number + step))}>+</Button>
              </group>
            );
          }
          if (["position", "rotation", "scale", "vector2"].includes(field.type)) {
            const count = field.type === "vector2" ? 2 : 3;
            const vector = Array.isArray(current) ? current.slice(0, count).map(Number) : Array(count).fill(field.type === "scale" ? 1 : 0);
            while (vector.length < count) vector.push(field.type === "scale" ? 1 : 0);
            return (
              <group key={field.name} position={[0, y, 0]}>
                <Button position={[0, 0.045, 0]} width={0.72} fontSize={0.023} color="#34465a" textColor="#ffffff" outline={false}>{(field.label ?? field.name).slice(0, 18).toUpperCase()}</Button>
                {vector.map((value: number, axis: number) => (
                  <group key={field.name + "-" + axis} position={[(axis - (count - 1) / 2) * 0.24, -0.035, 0]}>
                    <Button position={[0, 0.015, 0]} width={0.21} fontSize={0.021} color="#d8e0eb" textColor="#17202b" onClick={() => { const next = [...vector]; next[axis] = Math.min(field.max ?? Infinity, Math.max(field.min ?? -Infinity, Number((value - (field.step ?? 0.1)).toFixed(3)))); updateValue(next); }}>-</Button>
                    <Button position={[0, -0.065, 0]} width={0.21} fontSize={0.019} color="#26384c" textColor="#ffffff" outline={false}>{["X", "Y", "Z"][axis]}</Button>
                    <Button position={[0, -0.145, 0]} width={0.21} fontSize={0.021} color="#d8e0eb" textColor="#17202b" onClick={() => { const next = [...vector]; next[axis] = Math.min(field.max ?? Infinity, Math.max(field.min ?? -Infinity, Number((value + (field.step ?? 0.1)).toFixed(3)))); updateValue(next); }}>+</Button>
                  </group>
                ))}
              </group>
            );
          }
          if (field.type === "array" || field.type === "object" || field.type === "unknown") {
            const fallback = field.type === "array" ? [] : {};
            const draft = jsonDrafts[field.name] ?? JSON.stringify(current ?? fallback);
            return (
              <TextInput key={field.name} position={[0, y, 0]} width={0.72} fontSize={0.022}
                value={draft}
                placeholder={(field.label ?? field.name) + " · JSON"}
                onChange={(raw) => {
                  setJsonDrafts((previous) => ({ ...previous, [field.name]: raw }));
                  try {
                    const parsed = JSON.parse(raw);
                    const valid = field.type === "array"
                      ? Array.isArray(parsed)
                      : field.type === "object"
                        ? parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)
                        : true;
                    if (valid) updateValue(parsed);
                  } catch { /* Keep the editable draft until valid JSON is entered. */ }
                }}
              />
            );
          }
          if (["string", "image", "video", "audio", "font", "gltf", "color"].includes(field.type)) {
            return <TextInput key={field.name} position={[0, y, 0]} width={0.72} fontSize={0.027} value={String(current ?? "")} placeholder={field.label ?? field.name} onChange={updateValue} />;
          }
          return null;
        })}
        {selectedDefinition && selectedDefinition.schema.length > 4 && (
          <>
            <Button position={[-0.25, -1.22, 0]} width={0.34} fontSize={0.022} color="#34465a" textColor="#ffffff" onClick={() => setPropertyPage((value) => Math.max(0, value - 1))}>PREVIOUS</Button>
            <Button position={[0.25, -1.22, 0]} width={0.34} fontSize={0.022} color="#34465a" textColor="#ffffff" onClick={() => setPropertyPage((value) => Math.min(Math.ceil(selectedDefinition.schema.length / 4) - 1, value + 1))}>NEXT</Button>
            <Button position={[0, -1.34, 0]} width={0.28} fontSize={0.02} color="#26384c" textColor="#ffffff" outline={false}>PAGE {propertyPage + 1}/{Math.ceil(selectedDefinition.schema.length / 4)}</Button>
          </>
        )}
      </group>
    );
  }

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
