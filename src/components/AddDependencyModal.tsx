import { Modal, message } from "antd";
import { Editor } from "@toast-ui/react-editor";
import { useRef } from "react";
import "@toast-ui/editor/dist/toastui-editor.css";

interface AddDependencyModalProps {
  open: boolean;
  onOk: (content: string) => void;
  onCancel: () => void;
}

export const AddDependencyModal = ({
  open,
  onOk,
  onCancel,
}: AddDependencyModalProps) => {
  const editorRef = useRef<Editor>(null);

  const handleOk = () => {
    const markdown = editorRef.current?.getInstance().getMarkdown() || "";
    if (!markdown.trim()) {
      message.warning("請輸入內容");
      return;
    }
    onOk(markdown);
    // 清空編輯器
    editorRef.current?.getInstance().reset();
  };

  const handleCancel = () => {
    // 清空編輯器
    editorRef.current?.getInstance().reset();
    onCancel();
  };

  return (
    <Modal
      title="建立純文字 Dependency"
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      width={900}
      okText="建立"
      cancelText="取消"
      styles={{ body: { padding: "24px" } }}
    >
      <div style={{ marginTop: "16px" }}>
        <Editor
          ref={editorRef}
          initialValue=""
          height="400px"
          initialEditType="wysiwyg"
          useCommandShortcut={true}
          hideModeSwitch={false}
          toolbarItems={[
            ["heading", "bold", "italic", "strike"],
            ["hr", "quote"],
            ["ul", "ol", "task", "indent", "outdent"],
            ["table", "image", "link"],
            ["code", "codeblock"],
          ]}
        />
      </div>
    </Modal>
  );
};

