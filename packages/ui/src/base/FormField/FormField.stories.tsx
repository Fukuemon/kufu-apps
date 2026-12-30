import type { Decorator, Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { FormField } from "./FormField.js";
import storyFrame from "../../test/story-frame.module.css";
import { TextInput } from "../TextInput/TextInput.js";
import { Select } from "../Select/Select.js";
import { Textarea } from "../Textarea/Textarea.js";

const meta = {
  title: "コンポーネント/Base/FormField",
  component: FormField,
  args: {
    label: "Field label",
    children: <TextInput placeholder="Input value" />,
  },
  decorators: [
    (Story) => (
      <div className={storyFrame["max-w-md"]}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FormField>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * VRT は内容の高さで撮るため、追加した story の下端が切れないよう下に 16px の余白を付ける。
 * 既存の story に付けると baseline の画像が変わるため追加分だけに使う。
 */
const withBottomSpace: Decorator = (Story) => (
  <div className={storyFrame["bottom-space"]}>
    <Story />
  </div>
);

export const Default: Story = {
  /** 補足文付きの標準入力欄を描画する。 */
  render: () => (
    <FormField
      label="Field label"
      htmlFor="field-default"
      description="Short help text for the input."
    >
      <TextInput id="field-default" placeholder="Input value" />
    </FormField>
  ),
  /** 補足だけがあるとき、欄の説明が補足の文になり、誤りと必須の状態が付かないことを検証する。 */
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", {
      name: "Field label",
    });
    await expect(input).toHaveAccessibleDescription(
      "Short help text for the input.",
    );
    await expect(input).toBeValid();
    await expect(input).not.toBeRequired();
  },
};

export const Error: Story = {
  /** エラー文言付きの入力欄を描画する。 */
  render: () => (
    <FormField
      label="Field label"
      htmlFor="field-error"
      error="Enter a valid value."
    >
      <TextInput id="field-error" defaultValue="Invalid value" />
    </FormField>
  ),
  /** 誤りだけがあるとき、欄に `aria-invalid` が付き、欄の説明が誤りの文になることを検証する。 */
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", {
      name: "Field label",
    });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription("Enter a valid value.");
  },
};

export const Disabled: Story = {
  /** 無効化した入力欄を補足・エラーなしで描画する。 */
  render: () => (
    <FormField label="Field label" htmlFor="field-disabled">
      <TextInput id="field-disabled" disabled placeholder="Disabled input" />
    </FormField>
  ),
  /** 補足も誤りも無いとき、`aria-describedby` と `aria-invalid` を出さないことを検証する。 */
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", {
      name: "Field label",
    });
    await expect(input).not.toHaveAttribute("aria-describedby");
    await expect(input).not.toHaveAttribute("aria-invalid");
  },
};

export const ErrorWithDescription: Story = {
  decorators: [withBottomSpace],
  /** `htmlFor` を省略し、補足と誤りの両方を持つ入力欄を描画する。 */
  render: () => (
    <FormField
      label="Field label"
      description="Short help text for the input."
      error="Enter a valid value."
    >
      <TextInput defaultValue="Invalid value" />
    </FormField>
  ),
  /** 補足と誤りの両方があるとき、`htmlFor` なしでも補足に続けて誤りの文が説明として結ばれることを検証する。 */
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", {
      name: "Field label",
    });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(
      "Short help text for the input. Enter a valid value.",
    );
  },
};

export const Required: Story = {
  decorators: [withBottomSpace],
  /** 必須指定と補足文付きの入力欄を描画する。 */
  render: () => (
    <FormField
      label="Field label"
      description="Short help text for the input."
      required
    >
      <TextInput placeholder="Input value" />
    </FormField>
  ),
  /** 必須バッジが表示され、入力欄に `required` と「必須」を含むアクセシブル名が付くことを検証する。 */
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("必須")).toBeVisible();
    const input = canvas.getByRole("textbox", { name: /Field label/ });
    await expect(input).toBeRequired();
    await expect(input).toHaveAccessibleName(/必須/);
  },
};

export const Optional: Story = {
  decorators: [withBottomSpace],
  /** 任意指定の入力欄を描画する。 */
  render: () => (
    <FormField label="Field label" optional>
      <TextInput placeholder="Input value" />
    </FormField>
  ),
  /** 「任意」バッジが表示され、入力欄が必須にならないことを検証する。 */
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("任意")).toBeVisible();
    await expect(
      canvas.getByRole("textbox", { name: /Field label/ }),
    ).not.toBeRequired();
  },
};

export const LongLabel: Story = {
  decorators: [withBottomSpace],
  /** 全角 40 文字程度の長いラベルの折り返し確認用に描画する。 */
  render: () => (
    <FormField label="ラベルが長文になった場合の折り返しを確認するための項目名 (必須・全角 40 文字程度)">
      <TextInput placeholder="Input value" />
    </FormField>
  ),
};

export const SelectRequiredError: Story = {
  decorators: [withBottomSpace],
  /** 必須・補足・エラー付きの Select 欄を描画する。 */
  render: () => (
    <FormField
      label="Field label"
      description="Choose one option."
      error="Select an option."
      required
    >
      <Select defaultValue="">
        <option value="">Select an option</option>
        <option value="option-a">Option A</option>
      </Select>
    </FormField>
  ),
  /** Select に `required`・`aria-invalid`・補足と誤りの結合説明が渡ることを検証する。 */
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole("combobox", {
      name: /Field label/,
    });
    await expect(select).toBeRequired();
    await expect(select).toBeInvalid();
    await expect(select).toHaveAccessibleDescription(
      "Choose one option. Select an option.",
    );
  },
};

export const TextareaRequiredError: Story = {
  decorators: [withBottomSpace],
  /** 必須・補足・エラー付きの Textarea 欄を描画する。 */
  render: () => (
    <FormField
      label="Field label"
      description="Describe the request."
      error="Enter at least 10 characters."
      required
    >
      <Textarea defaultValue="Short" />
    </FormField>
  ),
  /** Textarea に `required`・`aria-invalid`・補足と誤りの結合説明が渡ることを検証する。 */
  play: async ({ canvasElement }) => {
    const textarea = within(canvasElement).getByRole("textbox", {
      name: /Field label/,
    });
    await expect(textarea).toBeRequired();
    await expect(textarea).toBeInvalid();
    await expect(textarea).toHaveAccessibleDescription(
      "Describe the request. Enter at least 10 characters.",
    );
  },
};

export const InputDefault: Story = {
  /** FormField なしの単体 TextInput（既定状態）を描画する。 */
  render: () => <TextInput placeholder="Input value" />,
};

export const InputError: Story = {
  /** FormField なしの単体 TextInput（`aria-invalid="true"`）を描画する。 */
  render: () => (
    <TextInput
      aria-invalid="true"
      aria-label="Field label"
      defaultValue="Invalid value"
    />
  ),
};

export const SelectDefault: Story = {
  /** FormField なしの単体 Select（既定状態）を描画する。 */
  render: () => (
    <Select defaultValue="option-a" aria-label="Field label">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
      <option value="option-c">Option C</option>
    </Select>
  ),
};

export const SelectDisabled: Story = {
  /** FormField なしの単体 Select（無効状態）を描画する。 */
  render: () => (
    <Select defaultValue="option-a" disabled aria-label="Field label">
      <option value="option-a">Option A</option>
      <option value="option-b">Option B</option>
    </Select>
  ),
};

export const TextareaDefault: Story = {
  /** FormField なしの単体 Textarea（既定状態）を描画する。 */
  render: () => <Textarea placeholder="Textarea value" />,
};

export const TextareaError: Story = {
  /** FormField なしの単体 Textarea（`aria-invalid="true"`）を描画する。 */
  render: () => (
    <Textarea
      aria-invalid="true"
      aria-label="Field label"
      defaultValue="Invalid value"
    />
  ),
};
