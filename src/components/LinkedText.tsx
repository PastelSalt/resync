// Typed text with its web addresses made into links.
import Box from '@mui/material/Box'
import { splitLinks } from '../lib/links.ts'
import { COLORS } from '../theme/colors.ts'

export function TextLink({ href, children }: { href: string; children: string }) {
  return (
    <Box
      component="a"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      sx={{
        color: COLORS.greenText,
        fontWeight: 500,
        textDecoration: 'underline',
        textUnderlineOffset: 3,
        overflowWrap: 'anywhere',
        '&:focus-visible': { outline: `3px solid ${COLORS.text}`, outlineOffset: 2 },
      }}
    >
      {children}
    </Box>
  )
}

export function LinkedText({ text }: { text: string }) {
  return (
    <>
      {splitLinks(text).map((part, index) =>
        part.href ? (
          <TextLink key={index} href={part.href}>
            {part.text}
          </TextLink>
        ) : (
          part.text
        ),
      )}
    </>
  )
}
