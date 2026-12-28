import "./globals.css";

export const metadata = {
  title: "CloudWise | Smart Cloud Cost Advisor",
  description: "Cloud service recommendation, monthly cost comparison and elasticity simulator."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
