import React from 'react';
import styled from 'styled-components';
import publicationFeed from '../data/recentPublications.json';

const StyledRecentPublications = styled.section`
  width: calc(100% - 60px);
  padding: 20px 30px 20px 30px;
  margin: 30px auto;
  background:var(--contrast-bg);
  border-radius: 30px;
  overflow: hidden
  

  h2 {
    margin-top: 0;
    font-family: 'Rubik', sans-serif;
    font-size: calc(1.3vw + 0.7em);
  }

  .publication {
    padding: 10px 0;
    border-bottom: 1px solid rgba(29, 117, 151, 0.2);
    line-height: 1.2;
  }

  .publication-title {
    font-weight: 700;
  }

  .publication-details
  .feed-updated {
    font-size: 0.9em;
  }

  .feed-updated {
    margin-bottom: 0;
  }

  @media only screen and (max-width: 700px) {
    padding: 24px;
  }
`;
const ItalicLine = styled.span`
  font-style: italic;
`;

// Make a list of member last names and first initials to match to publication details
const author_names = [
  {lastName: "Bader", firstInitial: "G"},
  {lastName: "Brudno", firstInitial: "M"},
  {lastName: "Gaiti", firstInitial: "F"},
  {lastName: "Haibe-Kains", firstInitial: "B"},
  {lastName: "Hoffman", firstInitial: "M"},
  {lastName: "Kumar", firstInitial: "K"},
  {lastName: "Liu", firstInitial: "G"},
  {lastName: "Minden", firstInitial: "M"},
  {lastName: "Moran", firstInitial: "M"},
  {lastName: "Pugh", firstInitial: "T"},
  {lastName: "Schwartz", firstInitial: "G"},
  {lastName: "Seuntjens", firstInitial: "J"}
];

// 2. Build a matcher for each author: "LastName FirstInitial..."
const author_matchers = author_names.map(({ lastName, firstInitial }) => {    // takes each list item and pulls out lastName, firstInitial
  const escapedLast = lastName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');    // protects punctuation in last names (like the hyphen in "Haibe-Kains"). Ensures they are treated as text characters, not regex commands.
  return new RegExp(`^${escapedLast}\\s+${firstInitial}\\.?(?:\\s*[A-Z]\\.?){0,2}$`);   // sets up regex expression: ${escapedLast}: must start with lastName, \\s+: followed by one or more spaces, ${firstInitial}\.?: followed by firstInitial and optional period, ?:\\s*[A-Z]\\.?){0,2}: followed by 0-2 optional initials in case the journal includes them. 
});

const isMemberAuthor = (authorName) =>
  author_matchers.some((regex) => regex.test(authorName.trim()));   // trims any leading/trailing spaces around the author names retrieved from pubmed. Loops through author_matchers and returns TRUE when at least one match is found.

const BoldAuthors = ({ authors = [] }) => (   // extract the authors prop from the publication details
  <>
    {authors.map((author, index) => (   // loops through every author in the publication details, adds a comma and space before every author (except the first one). calls on isMemberAuthor to bold (<strong>) any names that return TRUE.
      <React.Fragment key={`${author}-${index}`}>
        {index > 0 && ', '}
        {isMemberAuthor(author) ? <strong> <u>{author}</u> </strong> : author} 
      </React.Fragment>
    ))}
  </>
);

const RecentPublications = () => {
  const { publications, updatedAt } = publicationFeed;

  return (
    <StyledRecentPublications aria-labelledby="recent-publications-heading">
      <h2 id="recent-publications-heading">Recent Member Publications</h2>
      {publications.length === 0 ? (
        <p>
          The publication feed will appear here after member ORCID iDs are configured.
        </p>
      ) : (
        <div>
          {publications.map((publication) => (
            <article className="publication" key={publication.pmid}>
              <a
                className="publication-title"
                href={publication.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {publication.title}
              </a>
              <p className="publication-details">
                <BoldAuthors authors={publication.authors} />
                <ItalicLine> {publication.journal ? ` — ${publication.journal}` : ''} </ItalicLine>
                {publication.pubDate ? `, ${publication.pubDate}` : ''}
              </p>
            </article>
          ))}
        </div>
      )}
      {updatedAt && (
        <p className="feed-updated">
          PubMed data last refreshed:
          {' '}
          {new Date(updatedAt).toLocaleDateString()}
        </p>
      )}
    </StyledRecentPublications>
  );
};

export default RecentPublications;
