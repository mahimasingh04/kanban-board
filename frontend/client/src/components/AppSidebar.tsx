import { useAtom, useAtomValue, useSetAtom } from "jotai";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "./ui/sidebar";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  FolderKanban,
  Plus,
  LogOut,
  Kanban,
  Check,
  X,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCurrentUser, useProjects, useTaskBoards, useTeams } from "../hooks/useAppData";
import { useProjectMutations, useTaskBoardMutations } from "../hooks/useMutations";
import { selectedBoardIdAtom, selectedProjectIdAtom } from "../store/atom";
import { useAuth } from "@clerk/clerk-react";

 

export function AppSidebar() {
  const { state } = useSidebar();
   const collapsed = state === "collapsed";
      const navigate = useNavigate();
      const projects = useProjects();
       const boards = useTaskBoards();
       const teams = useTeams();
      const currentUser = useCurrentUser();
       const { createProject } = useProjectMutations();
         const { createTaskBoard } = useTaskBoardMutations();
       const [selectedProjectId, setSelectedProjectId] = useAtom(selectedProjectIdAtom);
       const [, setSelectedBoardId] = useAtom(selectedBoardIdAtom);
        const [isAddingProject, setIsAddingProject] = useState(false);
      const [newProjectName, setNewProjectName] = useState("");

      const { signOut } = useAuth();
  const handleLogout = async () => {
    await signOut();
    navigate("/login");
  };

     const handleAddProject = async () => {
         const name = newProjectName.trim();
         if(!name) return;

         try{
            const newProject = await createProject(name);
            
             const boardName = "Main Board";
      const newBoard = await createTaskBoard(
        boardName,
        newProject.id 
      );

      console.log(" Board created:", newBoard);

      
      setSelectedProjectId(newProject.id);
      setSelectedBoardId(newBoard.id);
      setNewProjectName("");
      setIsAddingProject(false);

    
      navigate("/board");

      console.log("✅ Project and board created successfully!");
         }catch(err) {
            console.error("Failed to create project:", err);
         }
     }

     return (
       <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
            <LayoutDashboard className="h-4 w-4 text-primary-foreground" />
          </div>
          {!collapsed && <span className="font-heading font-bold text-foreground">KanbanAI</span>}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Teams</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {teams.map((team) => (
                <SidebarMenuItem key={team.id}>
                  <SidebarMenuButton
                    onClick={() => navigate("/teams/" + team.id)}
                    className={location.pathname.includes(team.id) ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""}
                  >
                    <Users className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{team.name}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>My Tasks</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => navigate("/my-tasks")}
                  className={location.pathname === "/my-tasks" ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""}
                >
                  <ClipboardList className="h-4 w-4 shrink-0" />
                  {!collapsed && <span>Assigned to me</span>}
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center justify-between">
            Workspace
            {!collapsed && (
              <button onClick={() => setIsAddingProject(true)} className="text-primary hover:text-primary/80">
                <Plus className="h-4 w-4" />
              </button>
            )}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {isAddingProject && (
                <SidebarMenuItem>
                  <div className="flex items-center gap-1 px-2 py-1">
                    <input
                      autoFocus
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleAddProject(); if (e.key === "Escape") setIsAddingProject(false); }}
                      placeholder="Project name"
                      className="flex-1 text-sm bg-sidebar-accent rounded px-2 py-1 outline-none text-foreground placeholder:text-muted-foreground"
                    />
                    <button onClick={handleAddProject} className="text-primary hover:text-primary/80"><Check className="h-4 w-4" /></button>
                    <button onClick={() => setIsAddingProject(false)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
                  </div>
                </SidebarMenuItem>
              )}
              {projects.map((project) => (
                <SidebarMenuItem key={project.id}>
                  <SidebarMenuButton
                    onClick={() => {
                      setSelectedProjectId(project.id);
                      const projectBoards = boards.filter((b) => b.projectId === project.id);
                      if (projectBoards.length > 0) setSelectedBoardId(projectBoards[0].id);
                      navigate("/board");
                    }}
                    className={selectedProjectId === project.id && location.pathname === "/board" ? "bg-sidebar-accent text-sidebar-accent-foreground" : ""}
                  >
                    <FolderKanban className="h-4 w-4 shrink-0" />
                    {!collapsed && (
                      <div className="flex items-center gap-1 truncate">
                        <span className="text-muted-foreground text-xs">#</span>
                        <span className="truncate">{project.name}</span>
                      </div>
                    )}
                  </SidebarMenuButton>
                  {!collapsed && selectedProjectId === project.id && (
                    <div className="ml-6 mt-1 space-y-1">
                      {boards.filter((b) => b.projectId === project.id).map((board) => (
                        <button
                          key={board.id}
                          onClick={() => { setSelectedBoardId(board.id); navigate("/board"); }}
                          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground py-1 px-2 w-full rounded-sm hover:bg-muted"
                        >
                          <Kanban className="h-3 w-3" />
                          {board.name}
                        </button>
                      ))}
                    </div>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        {!collapsed && currentUser && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium text-primary">
                {currentUser.name.charAt(0)}
              </div>
              <span className="text-sm truncate">{currentUser.name}</span>
            </div>
            <button onClick={handleLogout} className="text-muted-foreground hover:text-foreground">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </SidebarFooter>
</Sidebar>

     )
}


