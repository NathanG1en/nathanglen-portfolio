import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import StopObject3D from "./StopObject3D";

const meta = {
  component: StopObject3D,
  tags: ["ai-generated"],
} satisfies Meta<typeof StopObject3D>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Compass: Story = {
  args: {
    kind: "compass",
    isDark: false,
  },
};

export const Piano3D: Story = {
  args: {
    kind: "piano",
    isDark: false,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /play riff/i })
    ).toBeVisible();
  },
};

export const CourtBall: Story = {
  args: {
    kind: "ball",
    isDark: false,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /basketball/i }));
    await expect(
      canvas.getByRole("button", { name: /bounce/i })
    ).toBeVisible();
  },
};
