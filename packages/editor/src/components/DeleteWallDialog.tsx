import { t } from "@kvadratura/i18n";
import { Button, Dialog } from "@kvadratura/ui";
import { useDeleteSelection } from "../hooks/useDeleteSelection";
import { useGroupActions } from "../hooks/useGroupActions";
import { useEditorUi } from "../store/editor-ui-store";

export function DeleteWallDialog() {
  const wallId = useEditorUi((state) => state.pendingDeleteId);
  const setPendingDelete = useEditorUi((state) => state.setPendingDelete);
  const forGroup = useEditorUi((state) => state.confirmGroupDelete);
  const setConfirmGroupDelete = useEditorUi(
    (state) => state.setConfirmGroupDelete,
  );
  const { remove } = useDeleteSelection();
  const { remove: removeGroup } = useGroupActions();
  const close = () => {
    setPendingDelete(null);
    setConfirmGroupDelete(false);
  };
  const confirm = () => {
    if (forGroup) removeGroup();
    else if (wallId) remove(wallId);
  };

  return (
    <Dialog
      open={wallId !== null || forGroup}
      title={t(forGroup ? "deleteGroup.title" : "deleteWall.title")}
      closeLabel={t("editor.close")}
      onClose={close}
      actions={
        <>
          <Button variant="secondary" onClick={close}>
            {t("deleteWall.cancel")}
          </Button>
          <Button variant="danger" onClick={confirm}>
            {t("deleteWall.confirm")}
          </Button>
        </>
      }
    >
      {t(forGroup ? "deleteGroup.body" : "deleteWall.body")}
    </Dialog>
  );
}
