import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import MilesCard from "./MilesCard";

const meta = {
  component: MilesCard,
  tags: ["ai-generated"],
} satisfies Meta<typeof MilesCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /walk/i }));
    await expect(canvas.getByText(/17\.5 min\/mi/i)).toBeVisible();
  },
};
