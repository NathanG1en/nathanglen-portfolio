import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import ContactForm from "./ContactForm";

const meta = {
  component: ContactForm,
  tags: ["ai-generated"],
} satisfies Meta<typeof ContactForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FilledAndSubmitted: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText("Name"), "Alex");
    await userEvent.type(canvas.getByLabelText("Email"), "alex@example.com");
    await userEvent.type(
      canvas.getByLabelText("Message"),
      "Would love to chat about your work."
    );
    await userEvent.click(
      canvas.getByRole("button", { name: /send message/i })
    );
    await expect(
      await canvas.findByText(/thanks for reaching out/i)
    ).toBeVisible();
  },
};
