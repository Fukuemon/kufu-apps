import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tag } from "./Tag.js";
import storyFrame from "../../test/story-frame.module.css";

const meta = {
  title: "コンポーネント/Base/Tag",
  component: Tag,
  args: {
    children: "製品カテゴリ",
  },
} satisfies Meta<typeof Tag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = {
  args: {
    size: "sm",
  },
};

export const Tones: Story = {
  /** 既定・必須・任意の 3 つの tone を `sm` サイズで並べて描画する。 */
  render: () => (
    <div className={storyFrame["wrap-sm"]}>
      <Tag size="sm">既定</Tag>
      <Tag size="sm" tone="required">
        必須
      </Tag>
      <Tag size="sm" tone="optional">
        任意
      </Tag>
    </div>
  ),
};

export const LongLabel: Story = {
  args: {
    children: "長いタグ表記が崩れないかを確認するためのカテゴリ名の例",
  },
};
