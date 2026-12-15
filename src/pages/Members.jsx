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
      <div className="pt-28 pb-16 px-4 sm:px-8 max-w-7xl mx-auto text-white">
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white font-['Cinzel',serif]">
            Club{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#E2E8F0] to-[#94A3B8]">
              Members
            </span>
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-[#8a9aa6] font-mono tracking-widest uppercase">
            The engineers and minds powering ANARC
          </p>
        </div>
        <TeamSection members={members} />
      </div>
      <Footer />
    </>
  )
}

export default Members
