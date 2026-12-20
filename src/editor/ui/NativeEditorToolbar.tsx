import type { ReactNode } from "react";
import { Button, Tool } from "cyengine";

type ActivePanel = "add" | "move" | "rotate" | "scale" | "properties" | "hierarchy" | "deploy" | "help" | null;

type NativeEditorToolbarProps = {
  activePanel: ActivePanel;
  canUndo: boolean;
  canRedo: boolean;
  hasSelection: boolean;
  projectId?: string;
  projectSaving: boolean;
  projectLoading: boolean;
  onAdd: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onMove: () => void;
  onRotate: () => void;
  onScale: () => void;
  onProperties: () => void;
  onHierarchy: () => void;
  onHelp: () => void;
  onSave: () => void;
  onExport: () => void;
  onLoad: () => void;
  onDeploy: () => void;
  onPublish: () => void;
  contextPanel?: ReactNode;
};

/**
 * XR editor controls are composed from CyEngine's existing spatial UI.
 * Tool supplies the camera-relative HUD; Button/HitBox/Interactable supply
 * engine-managed controller, pointer, and touch interaction.
 *
 * Editor state and actions remain in EditorUI/EditorContext. This component
 * owns presentation only and never maintains a second scene or selection.
 */
export default function NativeEditorToolbar(props: NativeEditorToolbarProps) {
  const {
    activePanel, canUndo, canRedo, hasSelection, projectId,
    projectSaving, projectLoading, onAdd, onUndo, onRedo,
    onMove, onRotate, onScale, onProperties, onHierarchy, onHelp, onSave, onExport,
    onLoad, onDeploy, onPublish, contextPanel,
  } = props;

  const items = [
    { label: "ADD", onClick: onAdd, active: activePanel === "add" },
    { label: "UNDO", onClick: onUndo, disabled: !canUndo },
    { label: "REDO", onClick: onRedo, disabled: !canRedo },
    { label: "MOVE", onClick: onMove, active: activePanel === "move", disabled: !hasSelection },
    { label: "ROTATE", onClick: onRotate, active: activePanel === "rotate", disabled: !hasSelection },
    { label: "SCALE", onClick: onScale, active: activePanel === "scale", disabled: !hasSelection },
    { label: "PROPS", onClick: onProperties, active: activePanel === "properties", disabled: !hasSelection },
    { label: "TREE", onClick: onHierarchy, active: activePanel === "hierarchy" },
    { label: "HELP", onClick: onHelp, active: activePanel === "help" },
    { label: "EXPORT", onClick: onExport },
    { label: "SAVE", onClick: onSave, disabled: !projectId || projectSaving },
    { label: "LOAD", onClick: onLoad, disabled: !projectId || projectLoading },
    { label: "DEPLOY", onClick: onDeploy, disabled: !projectId || projectSaving || projectLoading },
    { label: "PUBLISH", onClick: onPublish, disabled: !projectId || projectSaving },
  ];

  return (
    <Tool name="CypherVerse Editor" icon="edit" pos={[0, -0.68]} disableDraggable>
      <group>
        {items.map((item, index) => (
          <Button
            key={item.label}
            position={[(index % 6 - 2.5) * 0.155, 0.11 - Math.floor(index / 6) * 0.11, 0]}
            width={0.135}
            fontSize={0.022}
            color={item.active ? "#4778d8" : item.disabled ? "#343943" : "#d8e0eb"}
            textColor={item.disabled ? "#858b96" : "#17202b"}
            outline={false}
            onClick={item.disabled ? undefined : item.onClick}
          >
            {item.label}
          </Button>
        ))}
      </group>
      {contextPanel}
    </Tool>
  );
}
