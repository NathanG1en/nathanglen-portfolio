import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, within } from "storybook/test";
import ProjectModal from "./ProjectModal";
import { PROJECTS } from "@/data/projects";

const meta = {
  component: ProjectModal,
  tags: ["ai-generated"],
} satisfies Meta<typeof ProjectModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  args: {
    isOpen: true,
    onClose: fn(),
    project: PROJECTS[0],
  },
  play: async ({ canvasElement, userEvent, args }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole("dialog");
    await expect(dialog).toBeVisible();
    const closeBtn = within(dialog).getByRole("button", {
      name: /close modal/i,
    });
    await userEvent.click(closeBtn);
    await expect(args.onClose).toHaveBeenCalledOnce();
  },
};
