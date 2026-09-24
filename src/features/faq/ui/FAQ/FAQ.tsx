import Accordion from "@mui/material/Accordion"
import AccordionDetails from "@mui/material/AccordionDetails"
import AccordionSummary from "@mui/material/AccordionSummary"
import Box from "@mui/material/Box"
import Container from "@mui/material/Container"
import Typography from "@mui/material/Typography"
import ExpandMoreIcon from "@mui/icons-material/ExpandMore"
import Button from "@mui/material/Button"
import { Path } from "@/common/routing"
import { Link } from "react-router"

const faqItems = [
  {
    question: "How do I create a new todo list?",
    answer:
      "Enter a name in the Add new todolist field and click the add button. Your new todo list will appear on the main page.",
  },
  {
    question: "How do I add a new task?",
    answer: "Open the todo list you want to work with and click the add task button. Enter the task name and save it.",
  },
  {
    question: "How do I mark a task as completed?",
    answer: "Simply click the checkbox next to the task. Its status will be changed to completed.",
  },
  {
    question: "Can I see only active or completed tasks?",
    answer:
      "Yes! Use the filter at the bottom of the todo list. Choose Active to see unfinished tasks or Completed to see the tasks you have already finished.",
  },
  {
    question: "Why does pagination appear?",
    answer:
      "Pagination appears when your todo list contains more tasks than can fit on one page. Use the page buttons to easily navigate through your tasks.",
  },
  {
    question: "Can I delete a task?",
    answer:
      "Yes. Click the delete button next to the task you no longer need. Please note that deleted tasks cannot be restored.",
  },
  {
    question: "How can I change the app theme?",
    answer: "Use the theme switcher in the header to switch between light and dark mode whenever you like.",
  },
]

export const FAQ = () => {
  return (
    <Container maxWidth="md">
      <Box sx={{ py: 6, minHeight: "80vh" }}>
        <Box sx={{ textAlign: "center", mb: 5 }}>
          <Typography variant="h3" fontWeight={300} gutterBottom>
            {" "}
            How can we help?{" "}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: "auto", fontSize: "1.05rem" }}>
            Everything you need to know about managing your tasks and getting the most out of your todo list.{" "}
          </Typography>
        </Box>

        <Box>
          {faqItems.map((item) => (
            <Accordion
              key={item.question}
              disableGutters
              sx={{
                mb: 1.5,
                borderRadius: "10px ",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
                "&:before": { display: "none" },
                "&:first-of-type": { borderRadius: "10px" },
                "&:last-of-type": { borderRadius: "10px" },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{ px: 2.5, py: 0.5, minHeight: 58, "& .MuiAccordionSummary-content": { my: 1.5 } }}
              >
                <Typography fontWeight={600}>{item.question}</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 2.5, pb: 2.5, pt: 0 }}>
                <Typography color="text.secondary" lineHeight={1.7}>
                  {item.answer}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>

        <Box
          sx={{
            position: "fixed",
            top: 150,
            left: 50,
            zIndex: 1000,
            animation: "bounce 3s infinite",
            "@keyframes bounce": {
              "0%, 20%, 50%, 80%, 100%": { transform: "translateY(0)" },
              "40%": { transform: "translateY(-6px)" },
              "60%": { transform: "translateY(-3px)" },
            },
          }}
        >
          <Button
            component={Link}
            to={Path.Main}
            variant="contained"
            sx={{ borderRadius: "8px", px: 3, py: 1, fontWeight: 600, textTransform: "none" }}
          >
            ← Back to my tasks
          </Button>
        </Box>
      </Box>
    </Container>
  )
}
