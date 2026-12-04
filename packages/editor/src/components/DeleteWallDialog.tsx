import { t } from "@kvadratura/i18n";
import { Button, Dialog } from "@kvadratura/ui";
import { useDeleteSelection } from "../hooks/useDeleteSelection";
import { useEditorUi } from "../store/editor-ui-store";

export function DeleteWallDialog() {
  const wallId = useEditorUi((state) => state.pendingDeleteId);
  const setPendingDelete = useEditorUi((state) => state.setPendingDelete);
  const { remove } = useDeleteSelection();
  const close = () => setPendingDelete(null);

  return (
    <Dialog
      open={wallId !== null}
      title={t("deleteWall.title")}
      closeLabel={t("editor.close")}
      onClose={close}
      actions={
        <>
          <Button variant="secondary" onClick={close}>
            {t("deleteWall.cancel")}
          </Button>
          <Button variant="danger" onClick={() => wallId && remove(wallId)}>
            {t("deleteWall.confirm")}
          </Button>
        </>
      }
    >
      {t("deleteWall.body")}
    </Dialog>
  );
}
