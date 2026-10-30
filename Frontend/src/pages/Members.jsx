import { useState, useEffect } from 'react'
import TeamSection from '../components/TeamSection'
import TEAM_MEMBERS from '../components/Data'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import { getAllTeamMembers, getAllMembers } from '../firebase/dbService'

function Members() {
  const [members, setMembers] = useState(TEAM_MEMBERS)

  useEffect(() => {
    // 1. First check if dedicated team roster is configured via Torch Handover / Admin
    getAllTeamMembers()
      .then((customTeam) => {
        if (customTeam && customTeam.length > 0) {
          const formatted = customTeam.map((m, idx) => ({
            id: m.id,
            name: m.name,
            role: m.role || "Club Member",
            image: m.image || m.photo || "/team/default.jpg",
            featured: m.featured !== undefined ? m.featured : idx === 0,
            socials: {
              linkedin: m.socials?.linkedin || m.linkedin || "",
              github: m.socials?.github || m.github || "",
              instagram: m.socials?.instagram || m.instagram || "",
            },
          }));
          setMembers(formatted);
          return;
        }

        // 2. Fallback: load registered members from users collection
        return getAllMembers().then((firestoreMembers) => {
          if (firestoreMembers && firestoreMembers.length > 0) {
            const formatted = firestoreMembers.map((m) => ({
              id: m.id || m.uid,
              name: m.name,
              role: m.orgRole || (m.siteRole === "ADMIN" ? "ANARC Lead" : "Club Member"),
              image: m.photo || '/team/default.jpg',
              featured: m.siteRole === "ADMIN",
              socials: {
                linkedin: m.linkedin || '',
                github: m.github || '',
                instagram: m.instagram || '',
              },
            }));
            const existingIds = new Set(formatted.map((f) => f.id));
            const merged = [...formatted, ...TEAM_MEMBERS.filter((t) => !existingIds.has(t.id))];
            setMembers(merged);
          }
        });
      })
      .catch((err) => {
        console.warn("Could not fetch remote members, using static data:", err);
      });
  }, [])

  return (
    <>
      <Navbar />
      <div style={{ padding: '40px', color: 'white' }}>
        <h2>Club Members</h2>
        <TeamSection members={members} />
      </div>
      <Footer />
    </>
  )
}

export default Members
