import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";
import FieldCard from "./FieldCard";

const meta = {
  component: FieldCard,
  tags: ["ai-generated"],
} satisfies Meta<typeof FieldCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <div>
        <h3 className="text-lg font-semibold text-desk-ink">Graim Lab</h3>
        <p className="mt-1 text-sm text-desk-ink-muted">
          Comparative oncology and annotation bias.
        </p>
      </div>
    ),
  },
};

export const Interactive: Story = {
  args: {
    interactiveLabel: "Open sample card",
    onClick: fn(),
    children: <p className="text-sm text-desk-ink">Click to inspect</p>,
  },
  play: async ({ canvas, userEvent, args }) => {
    const card = canvas.getByRole("button", { name: /open sample card/i });
    await userEvent.click(card);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
