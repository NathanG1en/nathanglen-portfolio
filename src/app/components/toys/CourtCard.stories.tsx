import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import CourtCard from "./CourtCard";

const meta = {
  component: CourtCard,
  tags: ["ai-generated"],
} satisfies Meta<typeof CourtCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /hoops/i }));
    await expect(
      canvas.getByRole("img", { name: /interactive basketball court/i })
    ).toBeVisible();
  },
};
